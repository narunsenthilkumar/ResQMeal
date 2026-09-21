import { doc, setDoc, getDoc, collection, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase/firebase';
import { LocationCoordinates } from '../../types/location';
import { RouteInfo } from '../../types/routing';
import { locationService } from '../location/locationService';

const GOOGLE_MAPS_API_KEY =
  process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || 'AIzaSyDb3ppNayHKYJWZFMZ7OD6Qh3dT_i-bNT4';

// In-memory route cache
const routeCache = new Map<string, RouteInfo>();

/**
 * Decodes Google Encoded Polyline algorithm into array of coordinates
 */
export function decodePolyline(encoded: string): LocationCoordinates[] {
  if (!encoded) return [];
  const points: LocationCoordinates[] = [];
  let index = 0;
  const len = encoded.length;
  let lat = 0;
  let lng = 0;

  while (index < len) {
    let b: number;
    let shift = 0;
    let result = 0;
    do {
      b = encoded.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);
    const dlat = result & 1 ? ~(result >> 1) : result >> 1;
    lat += dlat;

    shift = 0;
    result = 0;
    do {
      b = encoded.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);
    const dlng = result & 1 ? ~(result >> 1) : result >> 1;
    lng += dlng;

    points.push({
      latitude: lat / 1e5,
      longitude: lng / 1e5,
    });
  }

  return points;
}

export const routeService = {
  /**
   * Calculate route calling Google Directions API (or Routes API fallback)
   */
  calculateRoute: async (
    origin: LocationCoordinates,
    destination: LocationCoordinates,
    assignmentId?: string
  ): Promise<RouteInfo> => {
    const routeId = `route-${origin.latitude.toFixed(3)}-${origin.longitude.toFixed(
      3
    )}-to-${destination.latitude.toFixed(3)}-${destination.longitude.toFixed(3)}`;

    if (routeCache.has(routeId)) {
      return routeCache.get(routeId)!;
    }

    try {
      const url = `https://maps.googleapis.com/maps/api/directions/json?origin=${origin.latitude},${origin.longitude}&destination=${destination.latitude},${destination.longitude}&key=${GOOGLE_MAPS_API_KEY}`;
      const response = await fetch(url);
      const data = await response.json();

      if (data.status === 'OK' && data.routes && data.routes.length > 0) {
        const route = data.routes[0];
        const leg = route.legs[0];
        const distanceKm = Math.round((leg.distance.value / 1000) * 10) / 10;
        const durationMins = Math.ceil(leg.duration.value / 60);
        const encodedPolyline = route.overview_polyline?.points || '';
        const decoded = decodePolyline(encodedPolyline);

        // Environmental impact metrics
        const foodRescuedKg = 35; // Default Rescue Batch size
        const fuelSaved = Math.round((distanceKm * 0.08) * 10) / 10; // ~8L per 100km
        const co2Reduction = Math.round(foodRescuedKg * 2.5 * 10) / 10;

        const routeInfo: RouteInfo = {
          routeId,
          assignmentId,
          origin,
          destination,
          polyline: encodedPolyline,
          decodedPolyline: decoded.length > 0 ? decoded : [origin, destination],
          distanceKm,
          durationMins,
          trafficStatus: durationMins > 20 ? 'moderate' : 'normal',
          estimatedFuelSaving: fuelSaved,
          estimatedCO2Reduction: co2Reduction,
          estimatedFoodRescuedKg: foodRescuedKg,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        routeService.cacheRoute(routeId, routeInfo);
        await routeService.saveRouteToFirestore(routeInfo);
        return routeInfo;
      }
    } catch (err) {
      console.warn('[RouteService] Google Directions API call failed, generating straight-line fallback:', err);
    }

    // Fallback straight-line polyline route
    const dist = locationService.calculateDistance(
      origin.latitude,
      origin.longitude,
      destination.latitude,
      destination.longitude
    );
    const mins = Math.max(Math.ceil((dist / 30) * 60), 3);
    const straightPoints = [
      origin,
      {
        latitude: (origin.latitude + destination.latitude) / 2,
        longitude: (origin.longitude + destination.longitude) / 2,
      },
      destination,
    ];

    const fallbackRoute: RouteInfo = {
      routeId,
      assignmentId,
      origin,
      destination,
      polyline: '',
      decodedPolyline: straightPoints,
      distanceKm: dist,
      durationMins: mins,
      trafficStatus: 'normal',
      estimatedFuelSaving: Math.round(dist * 0.08 * 10) / 10,
      estimatedCO2Reduction: 87.5,
      estimatedFoodRescuedKg: 35,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    routeService.cacheRoute(routeId, fallbackRoute);
    return fallbackRoute;
  },

  recalculateRoute: async (
    origin: LocationCoordinates,
    destination: LocationCoordinates,
    assignmentId?: string
  ): Promise<RouteInfo> => {
    const routeId = `route-${origin.latitude.toFixed(3)}-${origin.longitude.toFixed(
      3
    )}-to-${destination.latitude.toFixed(3)}-${destination.longitude.toFixed(3)}`;
    routeService.clearCachedRoute(routeId);
    return routeService.calculateRoute(origin, destination, assignmentId);
  },

  calculateShortestRoute: async (origin: LocationCoordinates, destination: LocationCoordinates) => {
    return routeService.calculateRoute(origin, destination);
  },

  calculateFastestRoute: async (origin: LocationCoordinates, destination: LocationCoordinates) => {
    return routeService.calculateRoute(origin, destination);
  },

  calculateETA: (distanceKm: number, speedKmh = 30): number => {
    return Math.max(Math.ceil((distanceKm / speedKmh) * 60), 2);
  },

  calculateDistance: (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    return locationService.calculateDistance(lat1, lon1, lat2, lon2);
  },

  getRoutePolyline: async (origin: LocationCoordinates, destination: LocationCoordinates): Promise<string> => {
    const route = await routeService.calculateRoute(origin, destination);
    return route.polyline;
  },

  decodePolyline: (encodedPolyline: string): LocationCoordinates[] => {
    return decodePolyline(encodedPolyline);
  },

  cacheRoute: (routeId: string, routeInfo: RouteInfo) => {
    routeCache.set(routeId, routeInfo);
  },

  clearCachedRoute: (routeId: string) => {
    routeCache.delete(routeId);
  },

  saveRouteToFirestore: async (routeInfo: RouteInfo) => {
    try {
      const docRef = doc(db, 'routes', routeInfo.routeId);
      await setDoc(docRef, routeInfo, { merge: true });
    } catch (e) {
      console.warn('[RouteService] Save Route Firestore Warning:', e);
    }
  },

  subscribeToRoute: (routeId: string, callback: (route: RouteInfo) => void) => {
    const docRef = doc(db, 'routes', routeId);
    return onSnapshot(docRef, (snapshot) => {
      if (snapshot.exists()) {
        callback(snapshot.data() as RouteInfo);
      }
    });
  },
};
