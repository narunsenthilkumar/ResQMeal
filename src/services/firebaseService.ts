import { DonationBatch, User, UserRole, DeliveryMission } from '../types';

// Initial Mock Seed Data for Instant Run capability
export const MOCK_DONATIONS: DonationBatch[] = [
  {
    id: 'batch-8491',
    donorId: 'donor-1',
    donorName: 'Metro Fresh Market',
    donorAddress: '742 Evergreen Terrace, Downtown',
    donorPhone: '+1 (555) 019-2834',
    donorLat: 37.7749,
    donorLng: -122.4194,
    title: 'Fresh Bakery & Dairy Surplus',
    items: [
      {
        id: 'item-1',
        name: 'Whole Grain Bread & Pastries',
        category: 'bakery',
        quantityKg: 25,
        estimatedServings: 60,
        expiryWindowHours: 12,
        storageRequirement: 'ambient',
      },
      {
        id: 'item-2',
        name: 'Organic Milk & Yogurt Cups',
        category: 'dairy',
        quantityKg: 20,
        estimatedServings: 50,
        expiryWindowHours: 8,
        storageRequirement: 'refrigerated',
      },
    ],
    totalKg: 45,
    totalServings: 110,
    createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    expiresAt: new Date(Date.now() + 10 * 3600 * 1000).toISOString(),
    status: 'volunteer_assigned',
    claimedByNgoId: 'ngo-101',
    claimedByNgoName: 'Hope Shelter Express',
    ngoAddress: '1088 Howard Street, West Side',
    ngoLat: 37.7812,
    ngoLng: -122.4089,
    assignedVolunteerId: 'vol-303',
    assignedVolunteerName: 'Alex Mercer',
    assignedVolunteerPhone: '+1 (555) 492-1029',
    qrCodePickup: 'FOODLINK-PICKUP-BATCH-8491',
    qrCodeDelivery: 'FOODLINK-DELIVERY-BATCH-8491',
    co2SavedKg: 85.5,
    aiAnalysis: {
      freshnessScore: 94,
      freshnessGrade: 'Excellent',
      estimatedServings: 110,
      recommendedExpiryHours: 10,
      priorityLevel: 'High',
      detectedFoodTypes: ['Artisanal Bread', 'Organic Milk'],
      safetyApproved: true,
      hazardWarnings: ['Contains wheat & lactose allergens'],
      storageRecommendations: 'Keep dairy chilled below 4°C during transport.',
      confidenceScore: 0.96,
    },
  },
  {
    id: 'batch-8470',
    donorId: 'donor-2',
    donorName: 'Grand Hyatt Catering',
    donorAddress: '555 Market Street, Financial District',
    donorPhone: '+1 (555) 238-9911',
    donorLat: 37.7897,
    donorLng: -122.4012,
    title: 'Prepared Gourmet Lunch Buffet',
    items: [
      {
        id: 'item-3',
        name: 'Grilled Chicken & Quinoa Bowls',
        category: 'prepared_meal',
        quantityKg: 35,
        estimatedServings: 80,
        expiryWindowHours: 4,
        storageRequirement: 'refrigerated',
      },
    ],
    totalKg: 35,
    totalServings: 80,
    createdAt: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
    expiresAt: new Date(Date.now() + 2 * 3600 * 1000).toISOString(),
    status: 'delivered',
    claimedByNgoId: 'ngo-102',
    claimedByNgoName: 'St. Jude Kitchen',
    ngoAddress: '320 Mission Street',
    ngoLat: 37.7901,
    ngoLng: -122.3965,
    assignedVolunteerId: 'vol-303',
    assignedVolunteerName: 'Alex Mercer',
    qrCodePickup: 'FOODLINK-PICKUP-BATCH-8470',
    qrCodeDelivery: 'FOODLINK-DELIVERY-BATCH-8470',
    pickupTime: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
    deliveredTime: new Date(Date.now() - 1 * 3600 * 1000).toISOString(),
    co2SavedKg: 70.0,
  },
];

let donationsStore: DonationBatch[] = [...MOCK_DONATIONS];

export const firebaseService = {
  async getDonations(): Promise<DonationBatch[]> {
    return donationsStore;
  },

  async addDonation(newBatch: Omit<DonationBatch, 'id' | 'createdAt' | 'status' | 'qrCodePickup' | 'qrCodeDelivery' | 'co2SavedKg'>): Promise<DonationBatch> {
    const id = `batch-${Math.floor(1000 + Math.random() * 9000)}`;
    const batch: DonationBatch = {
      ...newBatch,
      id,
      createdAt: new Date().toISOString(),
      status: 'available',
      qrCodePickup: `FOODLINK-PICKUP-${id}`,
      qrCodeDelivery: `FOODLINK-DELIVERY-${id}`,
      co2SavedKg: Math.round(newBatch.totalKg * 1.9 * 10) / 10,
    };
    donationsStore.unshift(batch);
    return batch;
  },

  async claimDonation(donationId: string, ngoId: string, ngoName: string, ngoAddress: string): Promise<DonationBatch | null> {
    const idx = donationsStore.findIndex((d) => d.id === donationId);
    if (idx !== -1) {
      donationsStore[idx] = {
        ...donationsStore[idx],
        status: 'claimed',
        claimedByNgoId: ngoId,
        claimedByNgoName: ngoName,
        ngoAddress: ngoAddress,
      };
      return donationsStore[idx];
    }
    return null;
  },

  async assignVolunteer(donationId: string, volunteerId: string, volunteerName: string, volunteerPhone: string): Promise<DonationBatch | null> {
    const idx = donationsStore.findIndex((d) => d.id === donationId);
    if (idx !== -1) {
      donationsStore[idx] = {
        ...donationsStore[idx],
        status: 'volunteer_assigned',
        assignedVolunteerId: volunteerId,
        assignedVolunteerName: volunteerName,
        assignedVolunteerPhone: volunteerPhone,
      };
      return donationsStore[idx];
    }
    return null;
  },

  async updateStatus(donationId: string, status: DonationBatch['status']): Promise<DonationBatch | null> {
    const idx = donationsStore.findIndex((d) => d.id === donationId);
    if (idx !== -1) {
      donationsStore[idx] = {
        ...donationsStore[idx],
        status,
        ...(status === 'picked_up' ? { pickupTime: new Date().toISOString() } : {}),
        ...(status === 'delivered' ? { deliveredTime: new Date().toISOString() } : {}),
      };
      return donationsStore[idx];
    }
    return null;
  },
};
