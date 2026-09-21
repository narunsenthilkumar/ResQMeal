import { LocationCoordinates } from './location';

export type AssignmentStatus =
  | 'Pending'
  | 'Accepted'
  | 'Volunteer Assigned'
  | 'Volunteer En Route'
  | 'Arrived at Donor'
  | 'Food Picked Up'
  | 'En Route to NGO'
  | 'Arrived at NGO'
  | 'Delivered'
  | 'Completed'
  | 'Cancelled';

export interface TimelineEvent {
  status: AssignmentStatus;
  timestamp: string;
  note?: string;
}

export interface RouteInfo {
  routeId: string;
  assignmentId?: string;
  origin: LocationCoordinates;
  destination: LocationCoordinates;
  polyline: string;
  decodedPolyline: LocationCoordinates[];
  distanceKm: number;
  durationMins: number;
  trafficStatus: 'normal' | 'moderate' | 'heavy';
  estimatedFuelSaving: number; // liters
  estimatedCO2Reduction: number; // kg CO2
  estimatedFoodRescuedKg: number; // kg
  createdAt?: string;
  updatedAt?: string;
}

export interface ETAInfo {
  distanceKm: number;
  durationMins: number;
  trafficDelayMins: number;
  formattedEta: string;
}

export interface LiveTrackingData {
  volunteerId: string;
  assignmentId?: string;
  latitude: number;
  longitude: number;
  heading?: number;
  speed?: number;
  accuracy?: number;
  batteryLevel?: number;
  status?: AssignmentStatus;
  timestamp: string;
  etaMins?: number;
  distanceRemainingKm?: number;
}

export interface VolunteerEfficiencyScore {
  volunteerId: string;
  efficiencyScore: number;
  avgSpeedKmh: number;
  routeEfficiencyRatio: number;
  completedDeliveries: number;
  totalFoodRescuedKg: number;
  avgResponseTimeMins: number;
  updatedAt: string;
}

export interface VolunteerCandidate {
  id: string;
  name: string;
  phone?: string;
  vehicle: 'bike' | 'car' | 'van' | 'walking';
  latitude: number;
  longitude: number;
  rescueScore: number;
  activeAssignmentsCount: number;
  avgResponseTimeMins: number;
  distanceKm: number;
  etaMins: number;
  matchScore: number;
}

export interface VolunteerAssignment {
  id: string;
  donationId: string;
  volunteerId: string;
  volunteerName: string;
  vehicle: string;
  donorAddress: string;
  ngoAddress: string;
  donorLat: number;
  donorLng: number;
  ngoLat: number;
  ngoLng: number;
  status: AssignmentStatus;
  estimatedArrival: string;
  distanceRemainingKm: number;
  routeId?: string;
  timeline?: TimelineEvent[];
  createdAt?: string;
  updatedAt?: string;
}

export interface RouteMapRef {
  drawRoute: (routeInfo: RouteInfo) => void;
  clearRoute: () => void;
  focusRoute: () => void;
  updateVolunteerMarker: (coords: LocationCoordinates) => void;
}
