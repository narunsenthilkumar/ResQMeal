import React, { createContext, useContext, useState, useEffect } from 'react';
import { DonationBatch, DonationStatus } from '../types';
import { firestoreService } from '../services/firebase/firestoreService';
import { MOCK_DONATIONS } from '../services/firebaseService';

export type TimeFilter = 'All' | 'Today' | 'This Week' | 'This Month';
export type StatusFilter = 'All' | 'Completed' | 'Pending' | 'Delivered' | 'Cancelled';

interface DonationContextType {
  donations: DonationBatch[];
  activeMission: DonationBatch | null;
  isLoading: boolean;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  statusFilter: StatusFilter;
  setStatusFilter: (filter: StatusFilter) => void;
  timeFilter: TimeFilter;
  setTimeFilter: (filter: TimeFilter) => void;
  filteredDonations: DonationBatch[];
  createDonation: (data: Omit<DonationBatch, 'id' | 'createdAt' | 'status' | 'qrCodePickup' | 'qrCodeDelivery' | 'co2SavedKg'>) => Promise<DonationBatch>;
  updateDonationDetails: (donationId: string, data: Partial<DonationBatch>) => Promise<void>;
  claimDonation: (donationId: string, ngoId: string, ngoName: string, ngoAddress: string) => Promise<void>;
  assignVolunteer: (donationId: string, volunteerId: string, volunteerName: string, volunteerPhone: string) => Promise<void>;
  updateDonationStatus: (donationId: string, status: DonationStatus) => Promise<void>;
  cancelDonation: (donationId: string) => Promise<void>;
  deleteDonation: (donationId: string) => Promise<void>;
  refreshDonations: () => Promise<void>;
}

const DonationContext = createContext<DonationContextType | undefined>(undefined);

export const DonationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [donations, setDonations] = useState<DonationBatch[]>(MOCK_DONATIONS);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('All');

  useEffect(() => {
    // Realtime Firestore Listener for Donations
    const unsubscribe = firestoreService.subscribeToDonations((remoteList) => {
      if (remoteList && remoteList.length > 0) {
        setDonations(remoteList);
      }
    });
    return () => unsubscribe();
  }, []);

  const refreshDonations = async () => {
    setIsLoading(true);
    // Realtime listener auto handles, set fallback state
    setIsLoading(false);
  };

  const createDonation = async (
    data: Omit<DonationBatch, 'id' | 'createdAt' | 'status' | 'qrCodePickup' | 'qrCodeDelivery' | 'co2SavedKg'>
  ) => {
    setIsLoading(true);
    const id = await firestoreService.createDonation(data);
    const newBatch: DonationBatch = {
      id,
      status: 'available',
      createdAt: new Date().toISOString(),
      qrCodePickup: `FOODLINK-PICKUP-${id}`,
      qrCodeDelivery: `FOODLINK-DELIVERY-${id}`,
      co2SavedKg: Math.round((data.totalKg || 25) * 1.9),
      ...data,
    };
    setDonations((prev) => [newBatch, ...prev]);
    setIsLoading(false);
    return newBatch;
  };

  const updateDonationDetails = async (donationId: string, data: Partial<DonationBatch>) => {
    await firestoreService.updateDonation(donationId, data);
    setDonations((prev) =>
      prev.map((d) => (d.id === donationId ? { ...d, ...data } : d))
    );
  };

  const claimDonation = async (donationId: string, ngoId: string, ngoName: string, ngoAddress: string) => {
    await firestoreService.claimDonation(donationId, ngoId, ngoName, ngoAddress);
    setDonations((prev) =>
      prev.map((d) =>
        d.id === donationId
          ? { ...d, status: 'claimed', claimedByNgoId: ngoId, claimedByNgoName: ngoName, ngoAddress }
          : d
      )
    );
  };

  const assignVolunteer = async (
    donationId: string,
    volunteerId: string,
    volunteerName: string,
    volunteerPhone: string
  ) => {
    await firestoreService.assignVolunteer(donationId, volunteerId, volunteerName, volunteerPhone);
    const targetDonation = donations.find((d) => d.id === donationId);
    if (targetDonation) {
      try {
        await firestoreService.createAllocation({
          donationId,
          donorId: targetDonation.donorId || 'donor-1',
          donorName: targetDonation.donorName || 'Metro Fresh Market',
          volunteerId,
          volunteerName,
          ngoId: targetDonation.claimedByNgoId || 'ngo-101',
          ngoName: targetDonation.claimedByNgoName || 'Hope Shelter Express',
          foodName: targetDonation.title || 'Surplus Food Batch',
          quantity: `${targetDonation.totalKg || 25} kg`,
          pickupAddress: targetDonation.donorAddress || '742 Evergreen Terrace',
          pickupTime: targetDonation.pickupWindow || 'Today, 5:30 PM',
        });
      } catch (err) {
        console.warn('createAllocation on assignVolunteer error:', err);
      }
    }
    setDonations((prev) =>
      prev.map((d) =>
        d.id === donationId
          ? {
              ...d,
              status: 'volunteer_assigned',
              assignedVolunteerId: volunteerId,
              assignedVolunteerName: volunteerName,
              assignedVolunteerPhone: volunteerPhone,
            }
          : d
      )
    );
  };

  const updateDonationStatus = async (donationId: string, status: DonationStatus) => {
    await firestoreService.updateDonationStatus(donationId, status);
    setDonations((prev) => prev.map((d) => (d.id === donationId ? { ...d, status } : d)));
  };

  const cancelDonation = async (donationId: string) => {
    await firestoreService.cancelDonation(donationId);
    setDonations((prev) => prev.map((d) => (d.id === donationId ? { ...d, status: 'cancelled' } : d)));
  };

  const deleteDonation = async (donationId: string) => {
    await firestoreService.deleteDonation(donationId);
    setDonations((prev) => prev.filter((d) => d.id !== donationId));
  };

  const activeMission = donations.find((d) => d.status === 'volunteer_assigned' || d.status === 'picked_up') || null;

  const filteredDonations = donations.filter((item) => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchesTitle = item.title.toLowerCase().includes(q);
      const matchesDonor = item.donorName.toLowerCase().includes(q);
      const matchesNgo = item.claimedByNgoName?.toLowerCase().includes(q) || false;
      const matchesId = item.id.toLowerCase().includes(q);
      if (!matchesTitle && !matchesDonor && !matchesNgo && !matchesId) {
        return false;
      }
    }

    if (statusFilter !== 'All') {
      if (statusFilter === 'Completed' && item.status !== 'delivered') return false;
      if (statusFilter === 'Delivered' && item.status !== 'delivered') return false;
      if (statusFilter === 'Pending' && (item.status === 'delivered' || item.status === 'cancelled')) return false;
      if (statusFilter === 'Cancelled' && item.status !== 'cancelled') return false;
    }

    if (timeFilter !== 'All') {
      const createdAt = new Date(item.createdAt).getTime();
      const now = Date.now();
      const oneDay = 24 * 3600 * 1000;
      if (timeFilter === 'Today' && now - createdAt > oneDay) return false;
      if (timeFilter === 'This Week' && now - createdAt > 7 * oneDay) return false;
      if (timeFilter === 'This Month' && now - createdAt > 30 * oneDay) return false;
    }

    return true;
  });

  return (
    <DonationContext.Provider
      value={{
        donations,
        activeMission,
        isLoading,
        searchQuery,
        setSearchQuery,
        statusFilter,
        setStatusFilter,
        timeFilter,
        setTimeFilter,
        filteredDonations,
        createDonation,
        updateDonationDetails,
        claimDonation,
        assignVolunteer,
        updateDonationStatus,
        cancelDonation,
        deleteDonation,
        refreshDonations,
      }}
    >
      {children}
    </DonationContext.Provider>
  );
};

export const useDonations = () => {
  const context = useContext(DonationContext);
  if (!context) {
    throw new Error('useDonations must be used within a DonationProvider');
  }
  return context;
};
