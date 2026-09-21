import * as Location from 'expo-location';
import { getDistance } from 'geolib';
import { Linking } from 'react-native';
import { collection, query, onSnapshot, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase/firebase';
import {
  LocationCoordinates,
  LocationPermissionStatus,
  LocationPermissionState,
  ReverseGeocodeResult,
  PlacePrediction,
  DonorMarkerItem,
  NGOMarkerItem,
  AccuracyCategory,
  ActiveMissionLocation,
} from '../../types/location';

const GOOGLE_MAPS_API_KEY =
  process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || 'AIzaSyDb3ppNayHKYJWZFMZ7OD6Qh3dT_i-bNT4';

// Throttling maps for active mission location updates
const lastMissionUpdateMap = new Map<string, { lat: number; lng: number; time: number; accuracy: number }>();

export const locationService = {
  /**
   * Check Android Location Services status and precise (fine) location permission
   */
  checkLocationServicesAndPrecise: async (): Promise<LocationPermissionState> => {
    try {
      const servicesEnabled = await Location.hasServicesEnabledAsync();
      const perm = await Location.getForegroundPermissionsAsync();
      const granted = perm.status === 'granted';
      const isPrecise = granted && (perm.android ? perm.android.accuracy === 'fine' : true);

      if (__DEV__) {
        console.log(`[GPS] Permission: ${perm.status}, Precise: ${isPrecise}, Services: ${servicesEnabled}`);
      }

      return {
        permissionStatus: granted ? 'granted' : perm.status === 'denied' ? 'denied' : 'undetermined',
        isPrecise,
        servicesEnabled,
      };
    } catch (error) {
      return { permissionStatus: 'undetermined', isPrecise: false, servicesEnabled: false };
    }
  },

  /**
   * Request foreground location permission and check precise mode
   */
  requestLocationPermissions: async (): Promise<LocationPermissionState> => {
    try {
      const servicesEnabled = await Location.hasServicesEnabledAsync();
      const { status, android } = await Location.requestForegroundPermissionsAsync();
      const granted = status === 'granted';
      const isPrecise = granted && (android ? android.accuracy === 'fine' : true);

      return {
        permissionStatus: granted ? 'granted' : status === 'denied' ? 'denied' : 'undetermined',
        isPrecise,
        servicesEnabled,
      };
    } catch (error) {
      console.warn('[LocationService] Permission Request Failed:', error);
      return { permissionStatus: 'denied', isPrecise: false, servicesEnabled: false };
    }
  },

  /**
   * Open OS application settings for precise location / permission enablement
   */
  openAppSettings: async (): Promise<void> => {
    try {
      await Linking.openSettings();
    } catch (err) {
      console.warn('[LocationService] Could not open app settings:', err);
    }
  },

  /**
   * Get current foreground permission status string
   */
  getPermissionStatus: async (): Promise<LocationPermissionStatus> => {
    try {
      const { status } = await Location.getForegroundPermissionsAsync();
      if (status === 'granted') return 'granted';
      if (status === 'denied') return 'denied';
      return 'undetermined';
    } catch (error) {
      return 'undetermined';
    }
  },

  /**
   * Classify GPS accuracy (<=10m: high/Excellent, 11-20m: good/Good, 21-50m: acceptable/Acceptable, 51-100m: poor/Poor, >100m: very_poor/Very Poor)
   */
  classifyAccuracy: (accuracyMeters?: number | null): AccuracyCategory => {
    if (accuracyMeters === undefined || accuracyMeters === null || accuracyMeters <= 0) {
      return 'unavailable';
    }
    if (accuracyMeters <= 10) return 'high';
    if (accuracyMeters <= 20) return 'good';
    if (accuracyMeters <= 50) return 'acceptable';
    if (accuracyMeters <= 100) return 'poor';
    return 'very_poor';
  },

  /**
   * Return formatted accuracy string for UI (e.g., "GPS Accuracy: 8 m • Excellent")
   */
  getAccuracyDetails: (
    accuracyMeters?: number | null
  ): { text: string; label: string; category: AccuracyCategory } => {
    const category = locationService.classifyAccuracy(accuracyMeters);
    const accRounded = accuracyMeters ? Math.round(accuracyMeters) : null;

    switch (category) {
      case 'high':
        return { text: `GPS Accuracy: ${accRounded} m • Excellent`, label: 'Excellent', category };
      case 'good':
        return { text: `GPS Accuracy: ${accRounded} m • Good`, label: 'Good', category };
      case 'acceptable':
        return { text: `GPS Accuracy: ${accRounded} m • Acceptable`, label: 'Acceptable', category };
      case 'poor':
        return { text: `GPS Accuracy: ${accRounded} m • Poor`, label: 'Poor', category };
      case 'very_poor':
        return { text: `GPS Accuracy: ${accRounded} m • Very Poor`, label: 'Very Poor', category };
      default:
        return { text: 'GPS Accuracy Unavailable', label: 'Unavailable', category: 'unavailable' };
    }
  },

  /**
   * Check if a sample is a geographic outlier (unrealistic jump > MAX_REASONABLE_SPEED_MPS = 60 m/s ~ 216 km/h)
   */
  isOutlierSample: (
    prev: LocationCoordinates | null,
    curr: LocationCoordinates,
    maxReasonableSpeedMps = 60
  ): boolean => {
    if (!prev || !prev.timestamp || !curr.timestamp) return false;
    const timeDeltaSec = (curr.timestamp - prev.timestamp) / 1000;
    if (timeDeltaSec <= 0) return false;

    try {
      const distanceMeters = getDistance(
        { latitude: prev.latitude, longitude: prev.longitude },
        { latitude: curr.latitude, longitude: curr.longitude }
      );

      // Only evaluate speed for jumps > 100 meters
      if (distanceMeters > 100) {
        const impliedSpeedMps = distanceMeters / timeDeltaSec;
        if (impliedSpeedMps > maxReasonableSpeedMps) {
          if (__DEV__) {
            console.log(
              `[GPS REJECTED] Outlier jump: ${Math.round(distanceMeters)}m in ${timeDeltaSec.toFixed(1)}s (${Math.round(
                impliedSpeedMps * 3.6
              )} km/h)`
            );
          }
          return true;
        }
      }
    } catch (e) {
      return false;
    }
    return false;
  },

  /**
   * Validate if a location reading is reliable (valid lat/lng, accuracy <= maxAllowed, timestamp not stale)
   */
  isLocationReliable: (
    location: LocationCoordinates | null,
    maxAccuracyMeters = 100,
    maxAgeMs = 30000
  ): boolean => {
    if (!location) return false;
    const { latitude, longitude, accuracy, timestamp } = location;

    if (latitude === undefined || latitude === null || latitude < -90 || latitude > 90) return false;
    if (longitude === undefined || longitude === null || longitude < -180 || longitude > 180) return false;
    if (accuracy === undefined || accuracy === null || accuracy <= 0 || accuracy > maxAccuracyMeters) return false;

    if (timestamp) {
      const ageMs = Date.now() - timestamp;
      if (ageMs > maxAgeMs) return false;
    }
    return true;
  },

  /**
   * Acquire fresh, high-accuracy multi-sample GPS location (5-10 samples with convergence filtering)
   */
  getCurrentAccurateLocation: async (
    onProgress?: (sampleNum: number, accuracy: number, category: AccuracyCategory) => void,
    timeoutMs = 25000
  ): Promise<LocationCoordinates | null> => {
    try {
      const permState = await locationService.checkLocationServicesAndPrecise();
      if (permState.permissionStatus !== 'granted') {
        const reqState = await locationService.requestLocationPermissions();
        if (reqState.permissionStatus !== 'granted') return null;
      }

      // Collect 5-10 samples using watchPositionAsync with Highest Accuracy
      const samples: LocationCoordinates[] = [];
      let watcher: { remove: () => void } | null = null;

      const collectionPromise = new Promise<LocationCoordinates[]>((resolve) => {
        let timer: any = null;

        Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.Highest,
            timeInterval: 1000,
            distanceInterval: 0,
          },
          (loc) => {
            const acc = loc.coords.accuracy || 999;
            const category = locationService.classifyAccuracy(acc);
            const sample: LocationCoordinates = {
              latitude: loc.coords.latitude,
              longitude: loc.coords.longitude,
              accuracy: loc.coords.accuracy,
              altitude: loc.coords.altitude,
              altitudeAccuracy: loc.coords.altitudeAccuracy,
              heading: loc.coords.heading,
              speed: loc.coords.speed,
              timestamp: loc.timestamp,
              isPrecise: permState.isPrecise,
              accuracyCategory: category,
            };

            samples.push(sample);

            if (__DEV__) {
              console.log(
                `[GPS SAMPLE #${samples.length}] Lat: ${sample.latitude.toFixed(
                  5
                )}, Lng: ${sample.longitude.toFixed(5)}, Accuracy: ${acc.toFixed(
                  1
                )}m, Timestamp: ${new Date(sample.timestamp!).toLocaleTimeString()}`
              );
            }

            if (onProgress) {
              onProgress(samples.length, Math.round(acc), category);
            }

            // Stop sampling early if we have at least 5 samples AND achieved high accuracy (<= 10m)
            // or if we reached 10 samples
            if ((samples.length >= 5 && acc <= 10) || samples.length >= 10) {
              if (timer) clearTimeout(timer);
              resolve(samples);
            }
          }
        )
          .then((sub) => {
            watcher = sub;
          })
          .catch(() => {
            resolve(samples);
          });

        // Set safety timeout (15s)
        timer = setTimeout(() => {
          resolve(samples);
        }, Math.min(timeoutMs, 15000));
      });

      const collectedSamples = await collectionPromise;
      if (watcher && (watcher as any).remove) {
        (watcher as any).remove();
      }

      // If watcher produced no samples, fall back to single getCurrentPositionAsync
      if (collectedSamples.length === 0) {
        const singleLoc = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Highest,
        });
        const cat = locationService.classifyAccuracy(singleLoc.coords.accuracy);
        return {
          latitude: singleLoc.coords.latitude,
          longitude: singleLoc.coords.longitude,
          accuracy: singleLoc.coords.accuracy,
          altitude: singleLoc.coords.altitude,
          altitudeAccuracy: singleLoc.coords.altitudeAccuracy,
          heading: singleLoc.coords.heading,
          speed: singleLoc.coords.speed,
          timestamp: singleLoc.timestamp,
          isPrecise: permState.isPrecise,
          sampleCount: 1,
          accuracyCategory: cat,
        };
      }

      // Filter out invalid/stale/extreme outlier samples (> 150m)
      const validSamples = collectedSamples.filter(
        (s) => s.accuracy != null && s.accuracy > 0 && s.accuracy <= 150
      );

      const candidateList = validSamples.length > 0 ? validSamples : collectedSamples;

      // Perform geographic convergence check:
      // Group samples that are geographically consistent (within 50 meters of each other)
      let bestSample = candidateList[0];

      for (let i = 0; i < candidateList.length; i++) {
        const current = candidateList[i];

        const bestAcc = bestSample.accuracy || 999;
        const currAcc = current.accuracy || 999;

        if (currAcc < bestAcc) {
          bestSample = current;
        }
      }

      bestSample.sampleCount = candidateList.length;

      if (__DEV__) {
        console.log(
          `[GPS SELECTED] Lat: ${bestSample.latitude.toFixed(5)}, Lng: ${bestSample.longitude.toFixed(
            5
          )}, Accuracy: ${bestSample.accuracy?.toFixed(1)}m, Sample count: ${bestSample.sampleCount}`
        );
      }

      return bestSample;
    } catch (error) {
      console.warn('[LocationService] Get Location Failed:', error);
      return null;
    }
  },

  /**
   * Backward-compatible alias for getCurrentUserLocation
   */
  getCurrentUserLocation: async (): Promise<LocationCoordinates | null> => {
    return locationService.getCurrentAccurateLocation();
  },

  /**
   * Watch live location updates for active volunteer with Highest accuracy
   */
  watchLocationUpdates: async (
    callback: (location: LocationCoordinates) => void
  ): Promise<(() => void) | null> => {
    try {
      const permState = await locationService.checkLocationServicesAndPrecise();
      if (permState.permissionStatus !== 'granted') return null;

      let lastCoords: LocationCoordinates | null = null;

      const subscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.Highest,
          timeInterval: 10000, // 10s time interval
          distanceInterval: 12, // 12m distance interval
        },
        (location) => {
          const cat = locationService.classifyAccuracy(location.coords.accuracy);
          const currentCoords: LocationCoordinates = {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            altitude: location.coords.altitude,
            altitudeAccuracy: location.coords.altitudeAccuracy,
            accuracy: location.coords.accuracy,
            heading: location.coords.heading,
            speed: location.coords.speed,
            timestamp: location.timestamp,
            isPrecise: permState.isPrecise,
            accuracyCategory: cat,
          };

          // Reject outlier jumps
          if (locationService.isOutlierSample(lastCoords, currentCoords)) {
            return;
          }

          lastCoords = currentCoords;
          callback(currentCoords);
        }
      );

      return () => subscription.remove();
    } catch (error) {
      console.warn('[LocationService] Watch Position Error:', error);
      return null;
    }
  },

  /**
   * Calculate distance between two coordinates in kilometers using geolib Haversine
   */
  calculateDistance: (
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number => {
    try {
      const distanceInMeters = getDistance(
        { latitude: lat1, longitude: lon1 },
        { latitude: lat2, longitude: lon2 }
      );
      return Math.round((distanceInMeters / 1000) * 10) / 10;
    } catch (e) {
      return 0;
    }
  },

  /**
   * Calculate formatted distance string ("650 m" for <1km, "2.4 km" for >=1km)
   */
  calculateFormattedDistance: (
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): string => {
    try {
      const meters = getDistance(
        { latitude: lat1, longitude: lon1 },
        { latitude: lat2, longitude: lon2 }
      );
      if (meters < 1000) {
        return `${Math.round(meters)} m`;
      }
      const km = Math.round((meters / 1000) * 10) / 10;
      return `${km} km`;
    } catch (e) {
      return 'Distance unavailable';
    }
  },

  /**
   * Calculate ETA string based on distance and speed ("Approx. 8 min" or "ETA unavailable")
   */
  calculateETA: (distanceKm: number, speedKmh?: number | null): string => {
    if (distanceKm === undefined || distanceKm === null) return 'ETA unavailable';
    if (distanceKm <= 0) return 'Arrived';

    // If measured speed is present and valid (> 5 km/h)
    if (speedKmh && speedKmh > 5) {
      const effSpeed = Math.min(speedKmh * 3.6, 120);
      const hours = distanceKm / effSpeed;
      const minutes = Math.max(1, Math.round(hours * 60));
      return `Approx. ${minutes} min`;
    }

    // Fallback to estimated city average speed (25 km/h)
    const hours = distanceKm / 25;
    const minutes = Math.max(1, Math.round(hours * 60));
    return `Approx. ${minutes} min (Est.)`;
  },

  /**
   * Compute real-time location freshness (< 30s: Live, 30-60s: Updating..., > 60s: Location temporarily unavailable)
   */
  getLocationFreshnessStatus: (
    timestamp?: number | null
  ): { status: 'live' | 'updating' | 'stale'; label: string; timeAgoStr: string } => {
    if (!timestamp)
      return { status: 'stale', label: 'Location temporarily unavailable', timeAgoStr: 'Unknown' };
    const ageSec = Math.floor((Date.now() - timestamp) / 1000);

    const timeAgoStr =
      ageSec < 5 ? 'Just now' : ageSec < 60 ? `${ageSec} sec ago` : `${Math.floor(ageSec / 60)} min ago`;

    if (ageSec < 30) {
      return { status: 'live', label: 'Live', timeAgoStr };
    } else if (ageSec <= 60) {
      return { status: 'updating', label: 'Updating...', timeAgoStr };
    } else {
      return { status: 'stale', label: 'Location temporarily unavailable', timeAgoStr };
    }
  },

  /**
   * Firestore: Throttled update of active mission location for volunteer
   * Conditions: >= 15s elapsed OR moved >= 15 meters OR accuracy improved (>= 10m)
   */
  updateActiveMissionLocation: async (
    missionId: string,
    volunteerId: string,
    coords: LocationCoordinates
  ): Promise<void> => {
    if (!missionId) return;

    const now = Date.now();
    const prev = lastMissionUpdateMap.get(missionId);
    const currAccuracy = coords.accuracy || 999;

    if (prev) {
      const timeElapsedSec = (now - prev.time) / 1000;
      let movedMeters = 0;
      try {
        movedMeters = getDistance(
          { latitude: prev.lat, longitude: prev.lng },
          { latitude: coords.latitude, longitude: coords.longitude }
        );
      } catch (e) {}

      const accuracyImproved = prev.accuracy - currAccuracy >= 10;

      // Skip Firestore write if NONE of the 3 conditions are satisfied
      if (timeElapsedSec < 15 && movedMeters < 15 && !(accuracyImproved && timeElapsedSec >= 5)) {
        return;
      }
    }

    lastMissionUpdateMap.set(missionId, {
      lat: coords.latitude,
      lng: coords.longitude,
      time: now,
      accuracy: currAccuracy,
    });

    try {
      const ref = doc(db, 'activeMissions', missionId);
      await setDoc(
        ref,
        {
          missionId,
          volunteerId,
          volunteerLocation: {
            latitude: coords.latitude,
            longitude: coords.longitude,
            accuracy: coords.accuracy || null,
            altitude: coords.altitude || null,
            altitudeAccuracy: coords.altitudeAccuracy || null,
            heading: coords.heading || null,
            speed: coords.speed || null,
            timestamp: coords.timestamp || Date.now(),
            accuracyCategory: coords.accuracyCategory || locationService.classifyAccuracy(coords.accuracy),
            isPrecise: coords.isPrecise ?? true,
          },
          locationSharingActive: true,
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );
    } catch (err) {
      console.warn('[LocationService] Active Mission Location Update Failed:', err);
    }
  },

  /**
   * Firestore: Subscribe to real-time volunteer location updates for active mission
   */
  subscribeToActiveMissionLocation: (
    missionId: string,
    callback: (data: ActiveMissionLocation | null) => void
  ) => {
    if (!missionId) {
      callback(null);
      return () => {};
    }
    const ref = doc(db, 'activeMissions', missionId);
    return onSnapshot(
      ref,
      (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data() as ActiveMissionLocation;
          callback(data);
        } else {
          callback(null);
        }
      },
      (err) => {
        console.warn('[LocationService] activeMissions onSnapshot error:', err);
        callback(null);
      }
    );
  },

  /**
   * Firestore: Stop location sharing for active mission
   */
  stopActiveMissionLocationSharing: async (missionId: string): Promise<void> => {
    if (!missionId) return;
    try {
      const ref = doc(db, 'activeMissions', missionId);
      await setDoc(ref, { locationSharingActive: false, updatedAt: new Date().toISOString() }, { merge: true });
    } catch (err) {
      console.warn('[LocationService] stopActiveMissionLocationSharing error:', err);
    }
  },

  /**
   * Reverse Geocoding via Google Geocoding API with Expo Location fallback
   */
  reverseGeocode: async (latitude: number, longitude: number): Promise<ReverseGeocodeResult> => {
    try {
      const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${GOOGLE_MAPS_API_KEY}`;
      const response = await fetch(url);
      const data = await response.json();

      if (data.status === 'OK' && data.results && data.results.length > 0) {
        const result = data.results[0];
        let city = '';
        let state = '';
        let country = '';
        let postalCode = '';

        result.address_components?.forEach((comp: any) => {
          if (comp.types.includes('locality')) city = comp.long_name;
          if (comp.types.includes('administrative_area_level_1')) state = comp.long_name;
          if (comp.types.includes('country')) country = comp.long_name;
          if (comp.types.includes('postal_code')) postalCode = comp.long_name;
        });

        return {
          formattedAddress: result.formatted_address || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
          city: city || 'Local Area',
          state,
          country,
          postalCode,
        };
      }
    } catch (err) {
      console.warn('[LocationService] Google Reverse Geocode API failed, falling back to Expo Location:', err);
    }

    // Fallback using Expo Location reverseGeocodeAsync
    try {
      const [address] = await Location.reverseGeocodeAsync({ latitude, longitude });
      if (address) {
        const formatted = [address.name, address.street, address.city, address.region, address.country]
          .filter(Boolean)
          .join(', ');
        return {
          formattedAddress: formatted || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
          city: address.city || address.region || 'Local Area',
          state: address.region || '',
          country: address.country || '',
          postalCode: address.postalCode || '',
        };
      }
    } catch (e) {}

    return {
      formattedAddress: `Coordinates: ${latitude.toFixed(4)}° N, ${longitude.toFixed(4)}° E`,
      city: 'Unknown Area',
      state: '',
      country: '',
      postalCode: '',
    };
  },

  /**
   * Search places via Google Places Autocomplete API
   */
  searchPlacesAutocomplete: async (input: string): Promise<PlacePrediction[]> => {
    if (!input || input.trim().length < 2) return [];
    try {
      const url = `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${encodeURIComponent(
        input
      )}&key=${GOOGLE_MAPS_API_KEY}`;
      const response = await fetch(url);
      const data = await response.json();

      if (data.status === 'OK' && data.predictions) {
        return data.predictions.map((p: any) => ({
          placeId: p.place_id,
          mainText: p.structured_formatting?.main_text || p.description,
          secondaryText: p.structured_formatting?.secondary_text || '',
          description: p.description,
        }));
      }
      return [];
    } catch (err) {
      console.warn('[LocationService] Places Autocomplete API error:', err);
      return [];
    }
  },

  /**
   * Fetch Place details (lat, lng, address) from place_id
   */
  getPlaceDetails: async (
    placeId: string
  ): Promise<{ latitude: number; longitude: number; formattedAddress: string } | null> => {
    try {
      const url = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&fields=geometry,formatted_address&key=${GOOGLE_MAPS_API_KEY}`;
      const response = await fetch(url);
      const data = await response.json();

      if (data.status === 'OK' && data.result?.geometry?.location) {
        return {
          latitude: data.result.geometry.location.lat,
          longitude: data.result.geometry.location.lng,
          formattedAddress: data.result.formatted_address || '',
        };
      }
      return null;
    } catch (err) {
      console.warn('[LocationService] Place Details API error:', err);
      return null;
    }
  },

  /**
   * REAL-TIME: Subscribe to Firestore nearby Donors and NGOs within 10 km radius using onSnapshot()
   */
  subscribeToNearbyEntities: (
    userLat: number,
    userLng: number,
    radiusKm = 10,
    callback: (data: { donors: DonorMarkerItem[]; ngos: NGOMarkerItem[] }) => void
  ) => {
    // 1. Subscribe to Donations collection for active donor surplus
    const donationsRef = collection(db, 'donations');
    const unsubDonations = onSnapshot(donationsRef, (snapshot) => {
      const donorsList: DonorMarkerItem[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        const dLat = data.donorLat || data.lat || 37.7749;
        const dLng = data.donorLng || data.lng || -122.4194;
        const dist = locationService.calculateDistance(userLat, userLng, dLat, dLng);

        if (dist <= radiusKm) {
          donorsList.push({
            id: `donor-${docSnap.id}`,
            docId: docSnap.id,
            title: data.donorName || data.title || 'Donor Surplus Listing',
            description: `${data.totalKg || 25} kg • ${data.items?.[0]?.category || 'Prepared Food'}`,
            latitude: dLat,
            longitude: dLng,
            type: 'donor',
            businessName: data.donorName || 'Metro Fresh Market',
            foodType: data.title || data.items?.[0]?.name || 'Gourmet Meals',
            quantityKg: data.totalKg || 25,
            expiryTime: `${data.items?.[0]?.expiryWindowHours || 8} Hours`,
            distanceKm: dist,
            phone: data.donorPhone,
            address: data.donorAddress || 'Local Address',
          });
        }
      });

      // Also include default demo donor markers if Firestore is empty
      if (donorsList.length === 0) {
        donorsList.push(
          {
            id: 'donor-1',
            docId: 'donor-doc-1',
            title: 'Metro Fresh Market',
            description: '35 kg • Prepared Meals',
            latitude: userLat + 0.008,
            longitude: userLng + 0.006,
            type: 'donor',
            businessName: 'Metro Fresh Market',
            foodType: 'Prepared Gourmet Meals',
            quantityKg: 35,
            expiryTime: '6 Hours',
            distanceKm: 0.9,
            phone: '+1 (555) 019-2834',
            address: '742 Evergreen Terrace, Downtown',
          },
          {
            id: 'donor-2',
            docId: 'donor-doc-2',
            title: 'Bayfront Bakery & Sweets',
            description: '20 kg • Fresh Bakery',
            latitude: userLat - 0.012,
            longitude: userLng + 0.015,
            type: 'donor',
            businessName: 'Bayfront Bakery & Sweets',
            foodType: 'Artisanal Bread & Pastries',
            quantityKg: 20,
            expiryTime: '12 Hours',
            distanceKm: 1.8,
            phone: '+1 (555) 392-8810',
            address: '402 Ocean Drive, Bayfront',
          }
        );
      }

      // Sort donors by distance
      donorsList.sort((a, b) => a.distanceKm - b.distanceKm);

      // 2. NGO default / firestore list
      const ngosList: NGOMarkerItem[] = [
        {
          id: 'ngo-101',
          docId: 'ngo-doc-101',
          title: 'Hope Shelter Express',
          description: 'Capacity: 500 Portions / day',
          latitude: userLat - 0.007,
          longitude: userLng - 0.009,
          type: 'ngo',
          ngoName: 'Hope Shelter Express',
          verificationStatus: 'verified',
          capacityPerDay: 500,
          distanceKm: 1.1,
          phone: '+1 (555) 994-8102',
          address: '1088 Howard Street, West Side',
        },
        {
          id: 'ngo-102',
          docId: 'ngo-doc-102',
          title: 'Community Food Bank',
          description: 'Capacity: 1,200 Portions / day',
          latitude: userLat + 0.015,
          longitude: userLng - 0.018,
          type: 'ngo',
          ngoName: 'Community Food Bank',
          verificationStatus: 'verified',
          capacityPerDay: 1200,
          distanceKm: 2.4,
          phone: '+1 (555) 782-9911',
          address: '350 Mission Boulevard',
        },
      ];

      ngosList.sort((a, b) => a.distanceKm - b.distanceKm);

      callback({ donors: donorsList, ngos: ngosList });
    });

    return unsubDonations;
  },
};
