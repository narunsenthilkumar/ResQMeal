export type UserRole = 'donor' | 'ngo' | 'volunteer' | 'admin';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  phone?: string;
  avatarUrl?: string;
  profileImageUrl?: string;
  createdAt: string;
  isVerified?: boolean;
}

export interface DonorProfile extends User {
  role: 'donor';
  businessName: string;
  businessType: 'restaurant' | 'hotel' | 'supermarket' | 'hostel' | 'wedding_hall' | 'household';
  address: string;
  lat: number;
  lng: number;
  licenseNumber?: string;
  rescueScore: number;
  totalDonationsCount: number;
  totalKgRescued: number;
}

export interface NGOProfile extends User {
  role: 'ngo';
  organizationName: string;
  taxId: string;
  registrationNumber: string;
  address: string;
  lat: number;
  lng: number;
  capacityPerDay: number;
  beneficiariesCount: number;
  verificationStatus: 'pending' | 'verified' | 'rejected';
  documentUrls?: string[];
  registrationDocumentUrl?: string;
  verificationDocumentUrl?: string;
  logoUrl?: string;
}

export interface VolunteerProfile extends User {
  role: 'volunteer';
  vehicleType: 'bicycle' | 'motorcycle' | 'car' | 'van' | 'on_foot';
  vehicleNumber?: string;
  operatingArea: string;
  lat: number;
  lng: number;
  isAvailable: boolean;
  totalDeliveries: number;
  totalKmTraveled: number;
  rating: number;
  badgesUnlocked: string[];
}

export interface AdminProfile extends User {
  role: 'admin';
  permissions: string[];
}

export interface FoodItem {
  id: string;
  name: string;
  category: 'prepared_meal' | 'bakery' | 'fresh_produce' | 'dairy' | 'packaged' | 'beverages';
  quantityKg: number;
  estimatedServings: number;
  expiryWindowHours: number;
  storageRequirement: 'ambient' | 'refrigerated' | 'frozen';
  allergens?: string[];
}

export interface AIFoodAnalysisResult {
  freshnessScore: number; // 0 to 100
  freshnessGrade: 'Excellent' | 'Good' | 'Moderate' | 'Urgent Use Required' | 'Unsafe';
  estimatedServings: number;
  recommendedExpiryHours: number;
  priorityLevel: 'High' | 'Medium' | 'Low';
  detectedFoodTypes: string[];
  safetyApproved: boolean;
  hazardWarnings?: string[];
  storageRecommendations: string;
  confidenceScore: number; // 0.0 to 1.0
}

export type DonationStatus = 
  | 'available'
  | 'claimed'
  | 'volunteer_assigned'
  | 'picked_up'
  | 'delivered'
  | 'cancelled'
  | 'expired';

export interface DonationBatch {
  id: string;
  donorId: string;
  donorName: string;
  donorAddress: string;
  donorPhone: string;
  donorLat: number;
  donorLng: number;
  title: string;
  items: FoodItem[];
  totalKg: number;
  totalServings: number;
  createdAt: string;
  expiresAt: string;
  status: DonationStatus;
  aiAnalysis?: AIFoodAnalysisResult;
  claimedByNgoId?: string;
  claimedByNgoName?: string;
  ngoAddress?: string;
  ngoLat?: number;
  ngoLng?: number;
  assignedVolunteerId?: string;
  assignedVolunteerName?: string;
  assignedVolunteerPhone?: string;
  qrCodePickup: string;
  qrCodeDelivery: string;
  pickupTime?: string;
  pickupWindow?: string;
  deliveredTime?: string;
  co2SavedKg: number;
  imageUrl?: string | null;
  foodName?: string;
  description?: string;
  category?: string;
  pickupAddress?: string;
  expiryTime?: string;
  unit?: string;
  quantity?: number;
  dietType?: string;
  condition?: string;
  aiAssisted?: boolean;
  aiExtractedFields?: FoodNLPResult;
}

export type FoodCategoryType =
  | 'cooked_meal'
  | 'packaged_food'
  | 'bakery'
  | 'fruits'
  | 'vegetables'
  | 'dairy'
  | 'beverages'
  | 'raw_food'
  | 'snacks'
  | 'other';

export type DietType = 'vegetarian' | 'non_vegetarian' | 'vegan' | 'mixed' | 'unknown';

export type UrgencyLevel = 'low' | 'medium' | 'high';

export interface FoodNLPResult {
  foodName: string | null;
  foodCategory: FoodCategoryType | null;
  quantity: number | null;
  unit: string | null;
  estimatedMeals: number | null;
  dietType: DietType | null;
  condition: string | null;
  preparationTime: string | null;
  pickupDeadline: string | null;
  urgency: UrgencyLevel | null;
  keywords: string[];
}

export interface NGOSearchFilters {
  foodCategory?: FoodCategoryType | null;
  dietType?: DietType | null;
  minimumMeals?: number | null;
  radiusKm?: number | null;
  pickupBefore?: string | null;
  keywords?: string[];
}

export interface AIOperationalAssistantResponse {
  answer: string;
  reasoning: string;
  suggestedAction?: string;
}

export interface DeliveryMission {
  id: string;
  donationId: string;
  volunteerId: string;
  volunteerName: string;
  donorName: string;
  donorAddress: string;
  donorLat: number;
  donorLng: number;
  ngoName: string;
  ngoAddress: string;
  ngoLat: number;
  ngoLng: number;
  status: 'assigned' | 'en_route_pickup' | 'at_pickup' | 'in_transit' | 'at_delivery' | 'completed';
  currentLat: number;
  currentLng: number;
  etaMinutes: number;
  distanceKm: number;
  startedAt: string;
  completedAt?: string;
  pickupProofUrl?: string;
  deliveryProofUrl?: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  iconName: string;
  badgeType: 'bronze' | 'silver' | 'gold' | 'platinum';
  unlockedAt?: string;
  progress: number; // 0.0 to 1.0
  isUnlocked: boolean;
}

export interface LeaderboardEntry {
  rank: number;
  id: string;
  name: string;
  role: UserRole;
  avatarUrl?: string;
  score: number;
  kgRescued: number;
  badge: string;
}

export interface Certificate {
  id: string;
  donationId: string;
  donorName: string;
  date: string;
  kgRescued: number;
  mealsProvided: number;
  co2SavedKg: number;
  taxDeductibleValue: string;
  issuedBy: string;
}

// --- SECURE QR FOOD HANDOVER & MESSAGING TYPES ---
export type QRTokenStatus = 'active' | 'used' | 'expired' | 'revoked';

export interface QRToken {
  id: string;
  tokenHash: string;
  allocationId: string;
  donationId: string;
  donorId: string;
  volunteerId: string;
  ngoId: string;
  status: QRTokenStatus;
  createdAt: string;
  expiresAt: string;
  usedAt?: string | null;
  rawToken?: string; // transient raw token for QR payload display
}

export interface Allocation {
  id: string;
  donationId: string;
  donorId: string;
  donorName?: string;
  ngoId: string;
  ngoName?: string;
  volunteerId: string;
  volunteerName?: string;
  foodName?: string;
  quantity?: string;
  pickupAddress?: string;
  pickupTime?: string;
  status: 'pending' | 'assigned' | 'accepted' | 'denied' | 'picked_up' | 'delivered' | 'cancelled';
  volunteerResponse?: 'pending' | 'accepted' | 'denied';
  qrTokenHash?: string;
  qrIssuedAt?: string;
  qrExpiresAt?: string;
  qrVersion?: number;
  currentRawPayload?: string;
  currentRawToken?: string;
  lastScannedAt?: string | null;
  lastScannedBy?: string | null;
  createdAt: string;
  assignedAt?: string;
  acceptedAt?: string | null;
  deniedAt?: string | null;
  currentQrTokenId?: string;
}

export interface FoodHandover {
  id: string;
  allocationId: string;
  donationId: string;
  donorId: string;
  volunteerId: string;
  ngoId: string;
  qrTokenId: string;
  status: 'completed';
  scannedAt: string;
}

export interface InAppMessage {
  id: string;
  recipientId: string;
  senderId?: string;
  type: 'handover_success' | 'pickup_allocated' | 'food_collected' | 'pickup_verified' | 'volunteer_assignment' | 'general';
  title: string;
  message: string;
  donationId: string;
  allocationId?: string;
  donorId?: string;
  ngoId?: string;
  volunteerId?: string;
  handoverId?: string;
  volunteerName?: string;
  donorName?: string;
  ngoName?: string;
  actionRequired?: boolean;
  read: boolean;
  createdAt: string;
}

export type PickupQRPayload = {
  type: 'FOODLOOP_PICKUP';
  version: 1;
  allocationId: string;
  volunteerId: string;
  donorId: string;
  token: string;
  issuedAt: string;
  expiresAt: string;
};

export interface ChatMessageItem {
  messageId: string;
  chatId: string;
  senderId: string;
  senderName: string;
  senderRole: 'donor' | 'volunteer';
  text: string;
  imageUrl?: string | null;
  messageType?: 'text' | 'image' | 'mixed';
  createdAt: string; // ISO or formatted
  timestampMs?: number;
  read: boolean;
}

export interface ChatRoom {
  chatId: string;
  missionId: string;
  allocationId?: string;
  donorId: string;
  donorName: string;
  volunteerId: string;
  volunteerName: string;
  ngoId?: string;
  createdAt: string;
  lastMessage?: string;
  lastMessageAt?: string;
  unreadCountDonor?: number;
  unreadCountVolunteer?: number;
  isClosed?: boolean;
}

export * from './analytics';
export * from './location';


