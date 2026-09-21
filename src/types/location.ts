export type LocationPermissionStatus = 'undetermined' | 'granted' | 'denied';

export type AccuracyCategory =
  | 'high' // <= 10m (Excellent)
  | 'good' // > 10m && <= 20m (Good)
  | 'acceptable' // > 20m && <= 50m (Acceptable)
  | 'poor' // > 50m && <= 100m (Poor)
  | 'very_poor' // > 100m (Very Poor)
  | 'unavailable';

export interface LocationPermissionState {
  permissionStatus: LocationPermissionStatus;
  isPrecise: boolean;
  servicesEnabled: boolean;
}

export interface LocationCoordinates {
  latitude: number;
  longitude: number;
  altitude?: number | null;
  accuracy?: number | null;
  altitudeAccuracy?: number | null;
  heading?: number | null;
  speed?: number | null;
  timestamp?: number;
  isPrecise?: boolean;
  sampleCount?: number;
  accuracyCategory?: AccuracyCategory;
}

export interface ActiveMissionLocation {
  missionId: string;
  volunteerId: string;
  volunteerLocation: LocationCoordinates;
  locationSharingActive: boolean;
  updatedAt: string;
}

export interface RouteCoordinates {
  origin: LocationCoordinates;
  destination: LocationCoordinates;
  waypoints?: LocationCoordinates[];
}

export interface ReverseGeocodeResult {
  formattedAddress: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
}

export interface PlacePrediction {
  placeId: string;
  mainText: string;
  secondaryText: string;
  description: string;
}

export interface MapMarkerItem {
  id: string;
  docId: string;
  title: string;
  description?: string;
  latitude: number;
  longitude: number;
  type: 'donor' | 'ngo' | 'volunteer' | 'user' | 'temporary';
  imageUrl?: string;
  address?: string;
}

export interface DonorMarkerItem extends MapMarkerItem {
  type: 'donor';
  businessName: string;
  foodType: string;
  quantityKg: number;
  expiryTime: string;
  distanceKm: number;
  phone?: string;
}

export interface NGOMarkerItem extends MapMarkerItem {
  type: 'ngo';
  ngoName: string;
  verificationStatus: 'verified' | 'pending' | 'rejected';
  capacityPerDay: number;
  distanceKm: number;
  phone?: string;
}

export interface MapRegion {
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
}

export interface MapViewRef {
  animateToLocation: (latitude: number, longitude: number) => void;
  animateToRegion: (region: MapRegion) => void;
  fitToCoordinates: (coords: LocationCoordinates[]) => void;
  centerOnCurrentLocation: () => void;
  clearRoute: () => void;
}
