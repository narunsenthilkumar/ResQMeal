import React, {
  useState,
  useEffect,
  useRef,
  useImperativeHandle,
  forwardRef,
  memo,
  useCallback,
} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { useLocation } from '../../hooks/useLocation';
import { useMapSelection } from '../../context/MapSelectionContext';
import { locationService } from '../../services/location/locationService';
import {
  MapMarkerItem,
  MapViewRef,
  MapRegion,
  LocationCoordinates,
  ReverseGeocodeResult,
  DonorMarkerItem,
  NGOMarkerItem,
} from '../../types/location';
import { PlacesSearchBar } from './PlacesSearchBar';
import { LocationBottomSheet } from './LocationBottomSheet';
import { NearbyMarkers } from './NearbyMarkers';
import { Button } from '../common/Button';
import {
  Navigation,
  ZoomIn,
  ZoomOut,
  Compass,
  RefreshCw,
  AlertCircle,
  MapPin,
} from 'lucide-react-native';

const GOOGLE_MAPS_API_KEY =
  process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || 'AIzaSyDb3ppNayHKYJWZFMZ7OD6Qh3dT_i-bNT4';

export interface ResQMapViewProps {
  origin?: LocationCoordinates;
  destination?: LocationCoordinates;
  waypoints?: LocationCoordinates[];
  markers?: MapMarkerItem[];
  onMarkerPress?: (marker: MapMarkerItem) => void;
  height?: number;
  showUserLocation?: boolean;
}

const ResQMapViewComponent = forwardRef<MapViewRef, ResQMapViewProps>(
  (
    {
      origin,
      destination,
      waypoints = [],
      markers = [],
      onMarkerPress,
      height = 420,
      showUserLocation = true,
    },
    ref
  ) => {
    const { colors } = useTheme();
    const { setSelectedEntity, setSelectedAddressDetails } = useMapSelection();
    const { location, isLoading, permissionStatus, errorMsg, refreshLocation, requestPermission } =
      useLocation(true);

    const nativeMapRef = useRef<any>(null);
    const webMapRef = useRef<any>(null);

    const [currentRegion, setCurrentRegion] = useState<MapRegion>({
      latitude: 37.7749,
      longitude: -122.4194,
      latitudeDelta: 0.03,
      longitudeDelta: 0.03,
    });
    const [zoomLevel, setZoomLevel] = useState<number>(14);

    // Selected temporary pin state
    const [tempPinCoords, setTempPinCoords] = useState<LocationCoordinates | null>(null);
    const [tempPinAddress, setTempPinAddress] = useState<ReverseGeocodeResult | null>(null);
    const [showBottomSheet, setShowBottomSheet] = useState<boolean>(false);

    // Live Nearby Donors & NGOs
    const [nearbyDonors, setNearbyDonors] = useState<DonorMarkerItem[]>([]);
    const [nearbyNgos, setNearbyNgos] = useState<NGOMarkerItem[]>([]);

    useEffect(() => {
      if (location) {
        setCurrentRegion({
          latitude: location.latitude,
          longitude: location.longitude,
          latitudeDelta: 0.03,
          longitudeDelta: 0.03,
        });

        // Real-time Firestore subscription for nearby Donors & NGOs
        const unsub = locationService.subscribeToNearbyEntities(
          location.latitude,
          location.longitude,
          10,
          (data) => {
            setNearbyDonors(data.donors);
            setNearbyNgos(data.ngos);
          }
        );
        return () => {
          if (unsub) unsub();
        };
      }
    }, [location]);

    // Imperative Handles for map controls
    useImperativeHandle(ref, () => ({
      animateToLocation: (lat: number, lng: number) => {
        if (Platform.OS === 'web' && webMapRef.current) {
          webMapRef.current.panTo({ lat, lng });
        } else if (nativeMapRef.current?.animateToRegion) {
          nativeMapRef.current.animateToRegion(
            {
              latitude: lat,
              longitude: lng,
              latitudeDelta: 0.02,
              longitudeDelta: 0.02,
            },
            1000
          );
        }
      },
      animateToRegion: (region: MapRegion) => {
        if (Platform.OS === 'web' && webMapRef.current) {
          webMapRef.current.panTo({ lat: region.latitude, lng: region.longitude });
        } else if (nativeMapRef.current?.animateToRegion) {
          nativeMapRef.current.animateToRegion(region, 1000);
        }
      },
      fitToCoordinates: (coords: LocationCoordinates[]) => {
        if (coords.length === 0) return;
        const win = typeof window !== 'undefined' ? (window as any) : null;
        if (Platform.OS === 'web' && webMapRef.current && win?.google?.maps) {
          const bounds = new win.google.maps.LatLngBounds();
          coords.forEach((c) => bounds.extend({ lat: c.latitude, lng: c.longitude }));
          webMapRef.current.fitBounds(bounds);
        } else if (nativeMapRef.current?.fitToCoordinates) {
          nativeMapRef.current.fitToCoordinates(
            coords.map((c) => ({ latitude: c.latitude, longitude: c.longitude })),
            { edgePadding: { top: 40, right: 40, bottom: 40, left: 40 }, animated: true }
          );
        }
      },
      centerOnCurrentLocation: () => {
        if (location) {
          if (Platform.OS === 'web' && webMapRef.current) {
            webMapRef.current.panTo({ lat: location.latitude, lng: location.longitude });
          } else if (nativeMapRef.current?.animateToRegion) {
            nativeMapRef.current.animateToRegion(
              {
                latitude: location.latitude,
                longitude: location.longitude,
                latitudeDelta: 0.02,
                longitudeDelta: 0.02,
              },
              1000
            );
          }
        }
      },
      clearRoute: () => {
        setTempPinCoords(null);
        setTempPinAddress(null);
        setShowBottomSheet(false);
      },
    }));

    const handleCenterCurrentLocation = () => {
      if (location) {
        if (Platform.OS === 'web' && webMapRef.current) {
          webMapRef.current.panTo({ lat: location.latitude, lng: location.longitude });
        } else if (nativeMapRef.current?.animateToRegion) {
          nativeMapRef.current.animateToRegion(
            {
              latitude: location.latitude,
              longitude: location.longitude,
              latitudeDelta: 0.02,
              longitudeDelta: 0.02,
            },
            1000
          );
        }
      } else {
        refreshLocation();
      }
    };

    const handleZoomIn = () => {
      setZoomLevel((prev) => Math.min(prev + 1, 20));
      if (Platform.OS !== 'web' && nativeMapRef.current) {
        setCurrentRegion((prev) => ({
          ...prev,
          latitudeDelta: prev.latitudeDelta / 1.5,
          longitudeDelta: prev.longitudeDelta / 1.5,
        }));
      }
    };

    const handleZoomOut = () => {
      setZoomLevel((prev) => Math.max(prev - 1, 3));
      if (Platform.OS !== 'web' && nativeMapRef.current) {
        setCurrentRegion((prev) => ({
          ...prev,
          latitudeDelta: prev.latitudeDelta * 1.5,
          longitudeDelta: prev.longitudeDelta * 1.5,
        }));
      }
    };

    // Handle Map Tap / Click
    const handleMapPress = useCallback(
      async (lat: number, lng: number) => {
        setTempPinCoords({ latitude: lat, longitude: lng });
        const address = await locationService.reverseGeocode(lat, lng);
        setTempPinAddress(address);
        setSelectedAddressDetails(address);
        setShowBottomSheet(true);
      },
      [setSelectedAddressDetails]
    );

    const userLat = location?.latitude || 37.7749;
    const userLng = location?.longitude || -122.4194;

    if (__DEV__) {
      console.log('[ResQMeal Map Diagnostics]', {
        platform: Platform.OS,
        hasApiKey: !!GOOGLE_MAPS_API_KEY,
        permissionStatus,
        hasLocation: !!location,
        userCoords: location ? `${location.latitude},${location.longitude}` : 'using_fallback',
        currentRegion,
      });
    }

    return (
      <View style={[styles.outerContainer, { height }]}>
        {/* Search Bar Overlay */}
        <PlacesSearchBar
          style={styles.searchOverlay}
          onPlaceSelected={(details) => {
            handleMapPress(details.latitude, details.longitude);
            if (Platform.OS === 'web' && webMapRef.current) {
              webMapRef.current.panTo({ lat: details.latitude, lng: details.longitude });
            }
          }}
        />

        {/* Non-Blocking GPS Banner Overlay */}
        {(isLoading || permissionStatus === 'denied') && (
          <View
            style={{
              position: 'absolute',
              top: 54,
              left: 12,
              right: 12,
              zIndex: 99,
              backgroundColor: permissionStatus === 'denied' ? 'rgba(239, 68, 68, 0.92)' : 'rgba(30, 41, 59, 0.88)',
              paddingHorizontal: 12,
              paddingVertical: 8,
              borderRadius: 8,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>
              {isLoading ? (
                <ActivityIndicator size="small" color="#FFFFFF" style={{ marginRight: 8 }} />
              ) : (
                <AlertCircle size={16} color="#FFFFFF" style={{ marginRight: 8 }} />
              )}
              <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '600', flex: 1 }}>
                {isLoading
                  ? 'Acquiring GPS location signal...'
                  : 'Location permission denied. Displaying fallback map.'}
              </Text>
            </View>
            {permissionStatus === 'denied' && (
              <TouchableOpacity
                onPress={requestPermission}
                style={{
                  backgroundColor: '#FFFFFF',
                  paddingHorizontal: 8,
                  paddingVertical: 4,
                  borderRadius: 4,
                  marginLeft: 8,
                }}
              >
                <Text style={{ color: '#1E293B', fontSize: 10, fontWeight: '700' }}>Grant GPS</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Map Rendering Container */}
        <View style={[styles.mapWrapper, { borderColor: colors.outlineVariant }]}>
          {Platform.OS === 'web' ? (
            // React-compatible Web Google Maps (@react-google-maps/api)
            (() => {
              try {
                const { GoogleMap, LoadScript, MarkerF } = require('@react-google-maps/api');
                return (
                  <LoadScript googleMapsApiKey={GOOGLE_MAPS_API_KEY}>
                    <GoogleMap
                      mapContainerStyle={{ width: '100%', height: '100%', borderRadius: 16 }}
                      center={{ lat: currentRegion.latitude, lng: currentRegion.longitude }}
                      zoom={zoomLevel}
                      onLoad={(map: any) => (webMapRef.current = map)}
                      onClick={(e: any) => {
                        if (e.latLng) {
                          handleMapPress(e.latLng.lat(), e.latLng.lng());
                        }
                      }}
                      options={{ disableDefaultUI: true }}
                    >
                      {/* User Current Location Marker (Red Pin) */}
                      {showUserLocation && (
                        <MarkerF
                          position={{ lat: userLat, lng: userLng }}
                          title="Your Current Location"
                          icon={{
                            url: 'http://maps.google.com/mapfiles/ms/icons/red-dot.png',
                          }}
                        />
                      )}

                      {/* Temporary Tapped Pin */}
                      {tempPinCoords && (
                        <MarkerF
                          position={{ lat: tempPinCoords.latitude, lng: tempPinCoords.longitude }}
                          title="Selected Location"
                          icon={{
                            url: 'http://maps.google.com/mapfiles/ms/icons/yellow-dot.png',
                          }}
                        />
                      )}

                      {/* Green Donor Markers */}
                      {nearbyDonors.map((donor, idx) => (
                        <MarkerF
                          key={`donor-${donor.id}-${idx}`}
                          position={{ lat: donor.latitude, lng: donor.longitude }}
                          title={`${donor.businessName} (Donor)`}
                          icon={{
                            url: 'http://maps.google.com/mapfiles/ms/icons/green-dot.png',
                          }}
                          onClick={() => {
                            setSelectedEntity(donor);
                            if (onMarkerPress) onMarkerPress(donor);
                          }}
                        />
                      ))}

                      {/* Blue NGO Markers */}
                      {nearbyNgos.map((ngo, idx) => (
                        <MarkerF
                          key={`ngo-${ngo.id}-${idx}`}
                          position={{ lat: ngo.latitude, lng: ngo.longitude }}
                          title={`${ngo.ngoName} (NGO)`}
                          icon={{
                            url: 'http://maps.google.com/mapfiles/ms/icons/blue-dot.png',
                          }}
                          onClick={() => {
                            setSelectedEntity(ngo);
                            if (onMarkerPress) onMarkerPress(ngo);
                          }}
                        />
                      ))}
                    </GoogleMap>
                  </LoadScript>
                );
              } catch (e) {
                return (
                  <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <Text style={{ color: colors.onSurface }}>Loading Web Map...</Text>
                  </View>
                );
              }
            })()
          ) : (
            // Native iOS / Android MapView
            // NOTE: PROVIDER_GOOGLE requires a native build (expo run:android).
            // In Expo Go, omit the provider so the default platform map renders.
            (() => {
              const MapViewNative = require('react-native-maps').default;
              const { Marker, PROVIDER_GOOGLE } = require('react-native-maps');

              return (
                <MapViewNative
                  ref={nativeMapRef}
                  style={styles.nativeMap}
                  provider={PROVIDER_GOOGLE}
                  initialRegion={currentRegion}
                  showsUserLocation={showUserLocation}
                  showsMyLocationButton={false}
                  onPress={(e: any) => {
                    const coords = e.nativeEvent.coordinate;
                    if (coords) {
                      handleMapPress(coords.latitude, coords.longitude);
                    }
                  }}
                >
                  {/* Current User Location (Red Marker) */}
                  {showUserLocation && (
                    <Marker
                      coordinate={{ latitude: userLat, longitude: userLng }}
                      title="Your Current Location"
                      pinColor="red"
                    />
                  )}

                  {/* Temporary Pin */}
                  {tempPinCoords && (
                    <Marker
                      coordinate={{
                        latitude: tempPinCoords.latitude,
                        longitude: tempPinCoords.longitude,
                      }}
                      title="Selected Pin"
                      pinColor="yellow"
                    />
                  )}

                  {/* Green Donor Markers */}
                  {nearbyDonors.map((donor, idx) => (
                    <Marker
                      key={`donor-${donor.id}-${idx}`}
                      coordinate={{ latitude: donor.latitude, longitude: donor.longitude }}
                      title={donor.businessName}
                      description={`${donor.quantityKg} kg • ${donor.foodType}`}
                      pinColor="green"
                      onPress={() => {
                        setSelectedEntity(donor);
                        if (onMarkerPress) onMarkerPress(donor);
                      }}
                    />
                  ))}

                  {/* Blue NGO Markers */}
                  {nearbyNgos.map((ngo, idx) => (
                    <Marker
                      key={`ngo-${ngo.id}-${idx}`}
                      coordinate={{ latitude: ngo.latitude, longitude: ngo.longitude }}
                      title={ngo.ngoName}
                      description={`Daily Capacity: ${ngo.capacityPerDay} Portions`}
                      pinColor="blue"
                      onPress={() => {
                        setSelectedEntity(ngo);
                        if (onMarkerPress) onMarkerPress(ngo);
                      }}
                    />
                  ))}
                </MapViewNative>
              );
            })()
          )}
        </View>

        {/* Floating Map Controls Overlay */}
        <View style={styles.floatingControls}>
          <TouchableOpacity
            style={[styles.controlBtn, { backgroundColor: colors.surfaceContainerHigh }]}
            onPress={handleCenterCurrentLocation}
          >
            <Navigation size={18} color={colors.primary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.controlBtn, { backgroundColor: colors.surfaceContainerHigh }]}
            onPress={handleZoomIn}
          >
            <ZoomIn size={18} color={colors.onSurface} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.controlBtn, { backgroundColor: colors.surfaceContainerHigh }]}
            onPress={handleZoomOut}
          >
            <ZoomOut size={18} color={colors.onSurface} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.controlBtn, { backgroundColor: colors.surfaceContainerHigh }]}
            onPress={() => handleCenterCurrentLocation()}
          >
            <Compass size={18} color={colors.secondary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.controlBtn, { backgroundColor: colors.surfaceContainerHigh }]}
            onPress={() => refreshLocation()}
          >
            <RefreshCw size={18} color={colors.tertiary} />
          </TouchableOpacity>
        </View>

        {/* Location BottomSheet for Tapped / Selected Coordinates */}
        {tempPinCoords && (
          <LocationBottomSheet
            visible={showBottomSheet}
            onClose={() => setShowBottomSheet(false)}
            latitude={tempPinCoords.latitude}
            longitude={tempPinCoords.longitude}
            addressDetails={tempPinAddress}
            nearbyDonors={nearbyDonors}
            nearbyNgos={nearbyNgos}
            distanceKm={locationService.calculateDistance(
              userLat,
              userLng,
              tempPinCoords.latitude,
              tempPinCoords.longitude
            )}
            onSaveLocation={(address, lat, lng) => {
              console.log('Saved selected location:', address, lat, lng);
            }}
          />
        )}

        {/* Real-time Nearby Markers Subscription Helper */}
        <NearbyMarkers userLat={userLat} userLng={userLng} radiusKm={10} />
      </View>
    );
  }
);

export const ResQMapView = memo(ResQMapViewComponent);

const styles = StyleSheet.create({
  outerContainer: { width: '100%', position: 'relative' },
  searchOverlay: {
    position: 'absolute',
    top: 12,
    left: 12,
    right: 12,
    zIndex: 20,
  },
  mapWrapper: {
    width: '100%',
    height: '100%',
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  nativeMap: { width: '100%', height: '100%' },
  floatingControls: {
    position: 'absolute',
    right: 12,
    bottom: 24,
    gap: 8,
    zIndex: 15,
  },
  controlBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  statusCard: {
    width: '100%',
    borderRadius: 16,
    borderWidth: 1,
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusTitle: { fontSize: 16, fontWeight: '800', marginTop: 10 },
  statusSub: { fontSize: 12, textAlign: 'center', marginTop: 4, paddingHorizontal: 12 },
});
