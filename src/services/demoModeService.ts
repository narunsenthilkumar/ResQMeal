import { DonationBatch, DeliveryMission, OperationalAlert, LeaderboardEntry, DonorMetrics, NGOMetrics, VolunteerMetrics } from '../types';

export const DEMO_DONATIONS: DonationBatch[] = [
  {
    id: 'demo-batch-101',
    donorId: 'donor-demo-1',
    donorName: 'Grand Hyatt Hotel & Catering',
    donorAddress: '555 Market Street, Financial District',
    donorPhone: '+1 (555) 234-5678',
    donorLat: 37.7897,
    donorLng: -122.4012,
    title: 'Gourmet Lunch Buffet Surplus',
    items: [
      {
        id: 'item-d1',
        name: 'Grilled Salmon & Organic Quinoa',
        category: 'prepared_meal',
        quantityKg: 35,
        estimatedServings: 80,
        expiryWindowHours: 4,
        storageRequirement: 'refrigerated',
      },
    ],
    totalKg: 35,
    totalServings: 80,
    createdAt: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
    expiresAt: new Date(Date.now() + 3.5 * 3600 * 1000).toISOString(),
    status: 'volunteer_assigned',
    claimedByNgoId: 'ngo-demo-1',
    claimedByNgoName: 'St. Anthony Food Pantry',
    ngoAddress: '150 Golden Gate Ave, Tenderloin',
    ngoLat: 37.7818,
    ngoLng: -122.4138,
    assignedVolunteerId: 'vol-demo-1',
    assignedVolunteerName: 'Carlos Ruiz (EV Van)',
    assignedVolunteerPhone: '+1 (555) 987-6543',
    qrCodePickup: 'FOODLINK-DEMO-PICKUP-101',
    qrCodeDelivery: 'FOODLINK-DEMO-DELIVERY-101',
    co2SavedKg: 66.5,
  },
  {
    id: 'demo-batch-102',
    donorId: 'donor-demo-2',
    donorName: 'Boudin Bakery & Cafe',
    donorAddress: '160 Jefferson Street, Fisherman Wharf',
    donorPhone: '+1 (555) 345-6789',
    donorLat: 37.8087,
    donorLng: -122.4158,
    title: 'Artisanal Sourdough & Pastries',
    items: [
      {
        id: 'item-d2',
        name: 'Freshly Baked Artisan Loaves',
        category: 'bakery',
        quantityKg: 28,
        estimatedServings: 70,
        expiryWindowHours: 12,
        storageRequirement: 'ambient',
      },
    ],
    totalKg: 28,
    totalServings: 70,
    createdAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
    expiresAt: new Date(Date.now() + 10 * 3600 * 1000).toISOString(),
    status: 'claimed',
    claimedByNgoId: 'ngo-demo-2',
    claimedByNgoName: 'Glide Community Kitchen',
    ngoAddress: '330 Ellis Street',
    ngoLat: 37.7852,
    ngoLng: -122.4112,
    qrCodePickup: 'FOODLINK-DEMO-PICKUP-102',
    qrCodeDelivery: 'FOODLINK-DEMO-DELIVERY-102',
    co2SavedKg: 53.2,
  },
  {
    id: 'demo-batch-103',
    donorId: 'donor-demo-3',
    donorName: 'Whole Foods Market SoMa',
    donorAddress: '399 4th St, San Francisco',
    donorPhone: '+1 (555) 456-7890',
    donorLat: 37.7821,
    donorLng: -122.3998,
    title: 'Organic Fresh Produce Crate',
    items: [
      {
        id: 'item-d3',
        name: 'Organic Apples, Greens & Berries',
        category: 'fresh_produce',
        quantityKg: 42,
        estimatedServings: 100,
        expiryWindowHours: 24,
        storageRequirement: 'ambient',
      },
    ],
    totalKg: 42,
    totalServings: 100,
    createdAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
    expiresAt: new Date(Date.now() + 20 * 3600 * 1000).toISOString(),
    status: 'available',
    qrCodePickup: 'FOODLINK-DEMO-PICKUP-103',
    qrCodeDelivery: 'FOODLINK-DEMO-DELIVERY-103',
    co2SavedKg: 79.8,
  },
];

export const DEMO_DELIVERY_MISSION: DeliveryMission = {
  id: 'demo-mission-1',
  donationId: 'demo-batch-101',
  volunteerId: 'vol-demo-1',
  volunteerName: 'Carlos Ruiz',
  donorName: 'Grand Hyatt Hotel & Catering',
  donorAddress: '555 Market Street, Financial District',
  donorLat: 37.7897,
  donorLng: -122.4012,
  ngoName: 'St. Anthony Food Pantry',
  ngoAddress: '150 Golden Gate Ave, Tenderloin',
  ngoLat: 37.7818,
  ngoLng: -122.4138,
  status: 'en_route_pickup',
  currentLat: 37.7865,
  currentLng: -122.4075,
  etaMinutes: 8,
  distanceKm: 1.4,
  startedAt: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
};

export const DEMO_ALERTS: OperationalAlert[] = [
  {
    id: 'alert-demo-1',
    type: 'donation_expiring',
    severity: 'HIGH',
    title: 'Surplus Expiring Soon',
    message: 'Grand Hyatt Lunch Buffet surplus expires in less than 3.5 hours!',
    timestamp: new Date(Date.now() - 15 * 60 * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    resolved: false,
    donationId: 'demo-batch-101',
  },
  {
    id: 'alert-demo-2',
    type: 'unassigned_donation',
    severity: 'MEDIUM',
    title: 'Unassigned Listing',
    message: 'Boudin Bakery surplus claimed by Glide Kitchen needs volunteer driver assignment.',
    timestamp: new Date(Date.now() - 35 * 60 * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    resolved: false,
    donationId: 'demo-batch-102',
  },
];

export const DEMO_LEADERBOARD: LeaderboardEntry[] = [
  {
    rank: 1,
    id: 'donor-demo-1',
    name: 'Grand Hyatt Hotel',
    role: 'donor',
    score: 940,
    kgRescued: 480,
    badge: 'Food Hero 👑',
  },
  {
    rank: 2,
    id: 'ngo-demo-1',
    name: 'St. Anthony Food Pantry',
    role: 'ngo',
    score: 890,
    kgRescued: 620,
    badge: 'Gold Rescuer 🥇',
  },
  {
    rank: 3,
    id: 'vol-demo-1',
    name: 'Carlos Ruiz',
    role: 'volunteer',
    score: 875,
    kgRescued: 390,
    badge: 'Gold Rescuer 🥇',
  },
];

let isDemoModeActive = false;

export const demoModeService = {
  isDemoMode(): boolean {
    return isDemoModeActive;
  },

  setDemoMode(enabled: boolean): void {
    isDemoModeActive = enabled;
  },

  getDemoDonations(): DonationBatch[] {
    return DEMO_DONATIONS;
  },

  getDemoDelivery(): DeliveryMission {
    return DEMO_DELIVERY_MISSION;
  },

  getDemoAlerts(): OperationalAlert[] {
    return DEMO_ALERTS;
  },

  getDemoLeaderboard(): LeaderboardEntry[] {
    return DEMO_LEADERBOARD;
  },
};
