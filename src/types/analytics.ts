import { UserRole, DonationStatus } from './index';

export type BadgeTier = 'new_rescuer' | 'bronze' | 'silver' | 'gold' | 'food_hero';

export interface Badge {
  id: string;
  code: BadgeTier;
  title: string;
  description: string;
  icon: string;
  minScore: number;
  unlockedAt?: string;
  isUnlocked?: boolean;
}

export interface RescueScoreWeights {
  mealsDonatedWeight: number; // e.g. 0.30
  consistencyWeight: number; // e.g. 0.20
  wasteReductionWeight: number; // e.g. 0.20
  successfulPickupsWeight: number; // e.g. 0.15
  timelyPickupsWeight: number; // e.g. 0.15
}

export interface RescueScore {
  userId: string;
  role: UserRole;
  score: number; // 0 to 1000
  badge: BadgeTier;
  badgeTitle: string;
  mealsDonatedScore: number;
  consistencyScore: number;
  wasteReductionScore: number;
  successfulPickupsScore: number;
  timelyPickupsScore: number;
  lastCalculatedAt: string;
}

export interface ImpactMetrics {
  mealsRescued: number;
  foodRescuedKg: number;
  foodWastePreventedKg: number;
  co2ReductionKg: number;
  waterSavedLiters: number;
  totalDonations: number;
  totalDeliveries: number;
}

export interface DonorMetrics extends ImpactMetrics {
  donorId: string;
  rescueScore: number;
  currentBadge: string;
  successfulPickups: number;
  onTimePickupRate: number; // 0-100%
  donationStreakDays: number;
  leaderboardRank: number;
  monthlyHistory: { month: string; kg: number; count: number }[];
}

export interface NGOMetrics {
  ngoId: string;
  totalFoodReceivedKg: number;
  mealsDistributed: number;
  beneficiariesServed: number;
  totalPickupsCompleted: number;
  avgPickupTimeMinutes: number;
  volunteerDeliveriesCount: number;
  foodWastePreventedKg: number;
  co2ImpactKg: number;
  monthlyTrends: { month: string; kgReceived: number; beneficiaries: number }[];
}

export interface VolunteerMetrics {
  volunteerId: string;
  totalDeliveries: number;
  successfulDeliveries: number;
  totalDistanceKm: number;
  avgResponseTimeMinutes: number;
  avgDeliveryTimeMinutes: number;
  rating: number;
  efficiencyScore: number; // 0-100
  foodRescuedKg: number;
  co2ReductionKg: number;
  badges: string[];
  weeklyPerformance: { day: string; deliveries: number; km: number }[];
  monthlyPerformance: { month: string; deliveries: number }[];
}

export type AlertSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type AlertType =
  | 'unassigned_donation'
  | 'volunteer_offline'
  | 'volunteer_delayed'
  | 'route_deviation'
  | 'donation_expiring'
  | 'ngo_capacity_exceeded'
  | 'failed_delivery'
  | 'cancelled_delivery'
  | 'no_volunteer_available';

export interface OperationalAlert {
  id: string;
  type: AlertType;
  severity: AlertSeverity;
  title: string;
  message: string;
  timestamp: string;
  resolved: boolean;
  donationId?: string;
  volunteerId?: string;
  ngoId?: string;
  donorId?: string;
}

export type PriorityLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export interface DonationPriority {
  donationId: string;
  priorityScore: number; // 0-100
  priorityLevel: PriorityLevel;
  perishabilityFactor: number;
  hoursRemaining: number;
  recommendedAction: string;
  explainableReason?: string;
}

export interface MatchScore {
  ngoId: string;
  ngoName: string;
  matchScore: number; // 0-100
  distanceScore: number;
  capacityScore: number;
  foodCompatibilityScore: number;
  demandScore: number;
  availabilityScore: number;
  distanceKm: number;
}

export interface VolunteerRankingScore {
  volunteerId: string;
  volunteerName: string;
  totalScore: number; // 0-100
  distanceScore: number;
  etaScore: number;
  availabilityScore: number;
  activeAssignmentsScore: number;
  responseTimeScore: number;
  rescueScoreWeight: number;
  vehicleScore: number;
  historicalSuccessScore: number;
  efficiencyScore: number;
  etaMinutes: number;
  distanceKm: number;
}

export interface AdminFilterState {
  category: 'ALL' | 'DONORS' | 'NGOS' | 'VOLUNTEERS' | 'DELIVERIES';
  subFilter:
    | 'ALL'
    | 'ACTIVE_DONATIONS'
    | 'AVAILABLE_VOLUNTEERS'
    | 'ACTIVE_VOLUNTEERS'
    | 'PENDING_REQUESTS'
    | 'ACTIVE_DELIVERIES'
    | 'COMPLETED_DELIVERIES'
    | 'CANCELLED_DELIVERIES';
  searchQuery: string;
  maxDistanceKm?: number;
  statusFilter?: string;
  dateRangeDays?: number;
}

export interface DemandAnalytics {
  peakRescueHours: { hour: string; count: number }[];
  peakRescueDays: { day: string; count: number }[];
  categoryDemandBreakdown: { category: string; percentage: number; kg: number }[];
  unusedCapacityKg: number;
  ngoDemandIndex: number;
  volunteerShortageRisk: 'Low' | 'Moderate' | 'High';
  forecastNote: string;
}
