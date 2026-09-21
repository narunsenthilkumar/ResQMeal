import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  addDoc,
  serverTimestamp,
  Unsubscribe,
  runTransaction,
  limit,
} from 'firebase/firestore';
import { db } from './firebase';
import {
  DonationBatch,
  DonationStatus,
  LeaderboardEntry,
  Achievement,
  DeliveryMission,
  QRToken,
  Allocation,
  FoodHandover,
  InAppMessage,
  PickupQRPayload,
} from '../../types';

// Helper function to convert all undefined values to null or strip them so Firestore setDoc/updateDoc never fails
function sanitizeForFirestore<T>(data: T): T {
  if (data === null || data === undefined) {
    return null as any;
  }
  if (typeof data !== 'object') {
    return data;
  }
  if (data instanceof Date) {
    return data.toISOString() as any;
  }
  if (Array.isArray(data)) {
    return data.map((item) => sanitizeForFirestore(item)) as any;
  }
  const sanitized: any = {};
  for (const key of Object.keys(data)) {
    const val = (data as any)[key];
    if (val !== undefined) {
      sanitized[key] = sanitizeForFirestore(val);
    } else {
      sanitized[key] = null;
    }
  }
  return sanitized;
}

export const firestoreService = {
  // --- DONATIONS COLLECTION ---
  createDonation: async (batchData: Partial<DonationBatch>): Promise<string> => {
    const docRef = doc(collection(db, 'donations'));
    const donationId = docRef.id;
    const newBatch = sanitizeForFirestore({
      id: donationId,
      donationId: donationId,
      status: 'available' as DonationStatus,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      co2SavedKg: Math.round((batchData.totalKg || 25) * 1.9),
      qrCodePickup: `FOODLINK-PICKUP-${donationId}`,
      qrCodeDelivery: `FOODLINK-DELIVERY-${donationId}`,
      ...batchData,
    });
    await setDoc(docRef, newBatch);
    return donationId;
  },

  updateDonation: async (donationId: string, data: Partial<DonationBatch>): Promise<void> => {
    const docRef = doc(db, 'donations', donationId);
    await updateDoc(docRef, sanitizeForFirestore({
      ...data,
      updatedAt: new Date().toISOString(),
    }));
  },

  claimDonation: async (donationId: string, ngoId: string, ngoName: string, ngoAddress: string): Promise<void> => {
    const docRef = doc(db, 'donations', donationId);
    await updateDoc(docRef, {
      status: 'claimed',
      claimedByNgoId: ngoId,
      claimedByNgoName: ngoName,
      ngoAddress: ngoAddress,
      updatedAt: new Date().toISOString(),
    });
  },

  assignVolunteer: async (donationId: string, volunteerId: string, volunteerName: string, volunteerPhone: string): Promise<void> => {
    const docRef = doc(db, 'donations', donationId);
    await updateDoc(docRef, {
      status: 'volunteer_assigned',
      assignedVolunteerId: volunteerId,
      assignedVolunteerName: volunteerName,
      assignedVolunteerPhone: volunteerPhone,
      updatedAt: new Date().toISOString(),
    });
  },

  updateDonationStatus: async (donationId: string, status: DonationStatus): Promise<void> => {
    const docRef = doc(db, 'donations', donationId);
    await updateDoc(docRef, {
      status,
      updatedAt: new Date().toISOString(),
    });
  },

  cancelDonation: async (donationId: string): Promise<void> => {
    const docRef = doc(db, 'donations', donationId);
    await updateDoc(docRef, {
      status: 'cancelled',
      updatedAt: new Date().toISOString(),
    });
  },

  deleteDonation: async (donationId: string): Promise<void> => {
    await deleteDoc(doc(db, 'donations', donationId));
  },

  // REAL-TIME: Subscribe to Donations Feed
  subscribeToDonations: (callback: (donations: DonationBatch[]) => void): Unsubscribe => {
    const q = query(collection(db, 'donations'), orderBy('createdAt', 'desc'));
    return onSnapshot(
      q,
      (snapshot) => {
        const list: DonationBatch[] = [];
        snapshot.forEach((d) => {
          list.push(d.data() as DonationBatch);
        });
        callback(list);
      },
      (err) => {
        console.warn('Realtime donations listener error:', err);
      }
    );
  },

  // --- FOOD ANALYSIS COLLECTION ---
  saveFoodAnalysis: async (donationId: string, analysisData: any): Promise<string> => {
    const docRef = doc(collection(db, 'foodAnalysis'));
    await setDoc(docRef, sanitizeForFirestore({
      analysisId: docRef.id,
      donationId,
      foodDetected: analysisData.detectedFoodTypes || ['Bakery', 'Meals'],
      freshnessScore: analysisData.freshnessScore || 90,
      safeUntil: new Date(Date.now() + (analysisData.shelfLifeHours || 8) * 3600 * 1000).toISOString(),
      estimatedServings: analysisData.estimatedServings || 50,
      priority: analysisData.priorityLevel || 'High',
      recommendation: analysisData.storageRecommendations || 'Refrigerate',
      imageUrl: analysisData.imageUrl || null,
      createdAt: new Date().toISOString(),
    }));
    return docRef.id;
  },

  // --- DELIVERIES COLLECTION ---
  createDeliveryMission: async (deliveryData: Partial<DeliveryMission>): Promise<string> => {
    const docRef = doc(collection(db, 'deliveries'));
    const delivery = sanitizeForFirestore({
      id: docRef.id,
      deliveryId: docRef.id,
      status: 'assigned',
      currentLat: 37.778,
      currentLng: -122.415,
      etaMinutes: 12,
      distanceKm: 2.1,
      startedAt: new Date().toISOString(),
      ...deliveryData,
    });
    await setDoc(docRef, delivery);
    return docRef.id;
  },

  // REAL-TIME: Subscribe to Volunteer Location
  subscribeToVolunteerLocation: (
    volunteerId: string,
    callback: (location: { latitude: number; longitude: number }) => void
  ): Unsubscribe => {
    const docRef = doc(db, 'volunteers', volunteerId);
    return onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists() && docSnap.data().currentLocation) {
        callback(docSnap.data().currentLocation);
      }
    });
  },

  updateVolunteerLocation: async (volunteerId: string, lat: number, lng: number): Promise<void> => {
    const docRef = doc(db, 'volunteers', volunteerId);
    await updateDoc(docRef, {
      currentLocation: { latitude: lat, longitude: lng },
      updatedAt: new Date().toISOString(),
    });
  },

  // --- LEADERBOARD & ACHIEVEMENTS COLLECTION ---
  // REAL-TIME: Subscribe to Leaderboard
  subscribeToLeaderboard: (callback: (entries: LeaderboardEntry[]) => void): Unsubscribe => {
    const q = query(collection(db, 'leaderboards'), orderBy('score', 'desc'));
    return onSnapshot(
      q,
      (snapshot) => {
        const list: LeaderboardEntry[] = [];
        let rank = 1;
        snapshot.forEach((d) => {
          list.push({ rank: rank++, ...d.data() } as LeaderboardEntry);
        });
        callback(list);
      },
      (err) => console.warn('Leaderboard listener error:', err)
    );
  },

  // REAL-TIME: Subscribe to User Food Rescue Score
  subscribeToUserRescueScore: (userId: string, callback: (score: number) => void): Unsubscribe => {
    const docRef = doc(db, 'donors', userId);
    return onSnapshot(docRef, (snap) => {
      if (snap.exists() && snap.data().foodRescueScore !== undefined) {
        callback(snap.data().foodRescueScore);
      }
    });
  },

  // --- CERTIFICATES COLLECTION ---
  saveCertificate: async (certData: any): Promise<string> => {
    const docRef = doc(collection(db, 'certificates'));
    const cert = {
      certificateId: docRef.id,
      id: docRef.id,
      createdAt: new Date().toISOString(),
      ...certData,
    };
    await setDoc(docRef, cert);
    return docRef.id;
  },

  // --- PHASE 5: REAL-TIME VOLUNTEERS LISTENER ---
  subscribeToVolunteers: (callback: (volunteers: any[]) => void): Unsubscribe => {
    const q = query(collection(db, 'volunteers'));
    return onSnapshot(
      q,
      (snapshot) => {
        const list: any[] = [];
        snapshot.forEach((d) => {
          list.push({ id: d.id, ...d.data() });
        });
        callback(list);
      },
      (err) => console.warn('Volunteers listener error:', err)
    );
  },

  // --- PHASE 5: REAL-TIME DELIVERIES LISTENER ---
  subscribeToDeliveries: (callback: (deliveries: DeliveryMission[]) => void): Unsubscribe => {
    const q = query(collection(db, 'deliveries'), orderBy('startedAt', 'desc'));
    return onSnapshot(
      q,
      (snapshot) => {
        const list: DeliveryMission[] = [];
        snapshot.forEach((d) => {
          list.push({ id: d.id, ...d.data() } as DeliveryMission);
        });
        callback(list);
      },
      (err) => console.warn('Deliveries listener error:', err)
    );
  },

  // --- PHASE 5: REAL-TIME ALERTS LISTENER ---
  subscribeToAlerts: (callback: (alerts: any[]) => void): Unsubscribe => {
    const q = query(collection(db, 'alerts'), orderBy('timestamp', 'desc'));
    return onSnapshot(
      q,
      (snapshot) => {
        const list: any[] = [];
        snapshot.forEach((d) => {
          list.push({ id: d.id, ...d.data() });
        });
        callback(list);
      },
      (err) => console.warn('Alerts listener error:', err)
    );
  },

  createAlert: async (alertData: any): Promise<string> => {
    const docRef = doc(collection(db, 'alerts'));
    const alert = {
      id: docRef.id,
      timestamp: new Date().toISOString(),
      resolved: false,
      ...alertData,
    };
    await setDoc(docRef, alert);
    return docRef.id;
  },

  resolveAlert: async (alertId: string): Promise<void> => {
    const docRef = doc(db, 'alerts', alertId);
    await updateDoc(docRef, { resolved: true, resolvedAt: new Date().toISOString() });
  },

  reassignVolunteer: async (
    donationId: string,
    volunteerId: string,
    volunteerName: string,
    volunteerPhone: string
  ): Promise<void> => {
    const donationRef = doc(db, 'donations', donationId);
    await updateDoc(donationRef, {
      status: 'volunteer_assigned',
      assignedVolunteerId: volunteerId,
      assignedVolunteerName: volunteerName,
      assignedVolunteerPhone: volunteerPhone,
      updatedAt: new Date().toISOString(),
    });
  },

  cancelAssignment: async (donationId: string, reason?: string): Promise<void> => {
    const donationRef = doc(db, 'donations', donationId);
    await updateDoc(donationRef, {
      status: 'claimed',
      assignedVolunteerId: null,
      assignedVolunteerName: null,
      assignedVolunteerPhone: null,
      cancellationReason: reason || 'Cancelled by Admin',
      updatedAt: new Date().toISOString(),
    });
  },

  forceRecalculateRoute: async (deliveryId: string): Promise<void> => {
    const deliveryRef = doc(db, 'deliveries', deliveryId);
    await updateDoc(deliveryRef, {
      recalculateRouteRequestedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  },

  markDeliveryResolved: async (deliveryId: string, donationId?: string): Promise<void> => {
    const deliveryRef = doc(db, 'deliveries', deliveryId);
    await updateDoc(deliveryRef, {
      status: 'completed',
      completedAt: new Date().toISOString(),
    });
    if (donationId) {
      const donationRef = doc(db, 'donations', donationId);
      await updateDoc(donationRef, {
        status: 'delivered',
        deliveredTime: new Date().toISOString(),
      });
    }
  },

  // --- SECURE ONE-TIME QR & HANDOVER SERVICE ---

  generateSecureToken: (): string => {
    if (typeof globalThis.crypto?.randomUUID === 'function') {
      return globalThis.crypto.randomUUID();
    }
    if (typeof globalThis.crypto?.getRandomValues === 'function') {
      const array = new Uint8Array(16);
      globalThis.crypto.getRandomValues(array);
      return Array.from(array, (b) => b.toString(16).padStart(2, '0')).join('');
    }
    const timestamp = Date.now().toString(36);
    const randomStr = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    return `sec_${timestamp}_${randomStr}`;
  },

  hashToken: (token: string): string => {
    let hash = 0;
    for (let i = 0; i < token.length; i++) {
      hash = (hash << 5) - hash + token.charCodeAt(i);
      hash |= 0;
    }
    return `hash_${Math.abs(hash)}_${token.substring(0, 10)}`;
  },

  createAllocation: async (data: {
    donationId: string;
    donorId: string;
    donorName?: string;
    volunteerId: string;
    volunteerName?: string;
    ngoId: string;
    ngoName?: string;
    foodName?: string;
    quantity?: string;
    pickupAddress?: string;
    pickupTime?: string;
  }): Promise<{ allocationId: string; rawPayload: string; rawToken: string }> => {
    let donorName = data.donorName || 'Metro Fresh Market';
    let foodName = data.foodName || 'Surplus Fresh Produce';
    let quantity = data.quantity || '25 kg';
    let pickupAddress = data.pickupAddress || '742 Evergreen Terrace';
    let pickupTime = data.pickupTime || 'Today, 5:30 PM';
    let ngoName = data.ngoName || 'Hope Shelter Express';

    try {
      const donSnap = await getDoc(doc(db, 'donations', data.donationId));
      if (donSnap.exists()) {
        const don = donSnap.data() as DonationBatch;
        if (don.donorName) donorName = don.donorName;
        if (don.title) foodName = don.title;
        if (don.totalKg) quantity = `${don.totalKg} kg`;
        if (don.donorAddress) pickupAddress = don.donorAddress;
        if (don.pickupWindow) pickupTime = don.pickupWindow;
        if (don.claimedByNgoName) ngoName = don.claimedByNgoName;
      }
    } catch (e) {
      console.warn('createAllocation donation fetch error:', e);
    }

    const q = query(
      collection(db, 'allocations'),
      where('donationId', '==', data.donationId),
      where('volunteerId', '==', data.volunteerId),
      limit(1)
    );
    const existingSnap = await getDocs(q);

    let allocRef;
    let allocationId;
    let qrVersion = 1;

    if (!existingSnap.empty) {
      allocRef = existingSnap.docs[0].ref;
      allocationId = existingSnap.docs[0].id;
      const existingData = existingSnap.docs[0].data();
      qrVersion = (existingData.qrVersion || 1) + 1;
    } else {
      allocRef = doc(collection(db, 'allocations'));
      allocationId = allocRef.id;
    }

    const rawToken = firestoreService.generateSecureToken();
    const tokenHash = firestoreService.hashToken(rawToken);
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 5 * 60 * 1000).toISOString();

    const rawPayloadObj: PickupQRPayload = {
      type: 'FOODLOOP_PICKUP',
      version: 1,
      allocationId,
      volunteerId: data.volunteerId,
      donorId: data.donorId,
      token: rawToken,
      issuedAt: now.toISOString(),
      expiresAt,
    };
    const rawPayload = JSON.stringify(rawPayloadObj);

    const allocationData: Allocation = {
      id: allocationId,
      donationId: data.donationId,
      donorId: data.donorId,
      donorName,
      volunteerId: data.volunteerId,
      volunteerName: data.volunteerName || 'Alex Mercer',
      ngoId: data.ngoId,
      ngoName,
      foodName,
      quantity,
      pickupAddress,
      pickupTime,
      status: 'pending',
      volunteerResponse: 'pending',
      qrTokenHash: tokenHash,
      qrIssuedAt: now.toISOString(),
      qrExpiresAt: expiresAt,
      qrVersion,
      currentRawPayload: rawPayload,
      currentRawToken: rawToken,
      createdAt: now.toISOString(),
      assignedAt: now.toISOString(),
      acceptedAt: null,
      deniedAt: null,
    };

    await setDoc(allocRef, sanitizeForFirestore(allocationData), { merge: true });

    // Create Volunteer In-App Message for notification feed
    const volMsgId = `volunteer_assignment_${allocationId}`;
    await setDoc(
      doc(db, 'messages', volMsgId),
      sanitizeForFirestore({
        id: volMsgId,
        recipientId: data.volunteerId,
        senderId: data.ngoId,
        type: 'volunteer_assignment',
        title: 'New Food Rescue Assignment',
        message: `You have been assigned to collect food from ${donorName}.`,
        allocationId,
        donationId: data.donationId,
        donorId: data.donorId,
        ngoId: data.ngoId,
        volunteerId: data.volunteerId,
        actionRequired: true,
        read: false,
        createdAt: now.toISOString(),
      }),
      { merge: true }
    );

    return {
      allocationId,
      rawPayload,
      rawToken,
    };
  },

  subscribeToPendingVolunteerAllocations: (
    volunteerId: string,
    callback: (allocations: Allocation[]) => void
  ): Unsubscribe => {
    const q = query(
      collection(db, 'allocations'),
      where('volunteerId', 'in', [volunteerId, 'vol-303'])
    );
    return onSnapshot(
      q,
      (snapshot) => {
        const list: Allocation[] = [];
        snapshot.forEach((d) => {
          const data = d.data() as Allocation;
          if (data.status === 'pending' || data.volunteerResponse === 'pending') {
            list.push({ ...data, id: d.id });
          }
        });
        const unique = Array.from(new Map(list.map((a) => [a.id, a])).values());
        callback(unique);
      },
      (err) => console.warn('Pending allocations listener error:', err)
    );
  },

  acceptAllocation: async (
    allocationId: string,
    volunteerId: string,
    volunteerName: string
  ): Promise<void> => {
    const allocRef = doc(db, 'allocations', allocationId);
    const allocSnap = await getDoc(allocRef);
    if (!allocSnap.exists()) throw new Error('Allocation not found.');

    const alloc = allocSnap.data() as Allocation;
    if (alloc.status === 'accepted' || alloc.volunteerResponse === 'accepted') {
      return;
    }

    const nowIso = new Date().toISOString();

    await updateDoc(
      allocRef,
      sanitizeForFirestore({
        status: 'accepted',
        volunteerResponse: 'accepted',
        acceptedAt: nowIso,
        updatedAt: nowIso,
      })
    );

    await updateDoc(
      doc(db, 'donations', alloc.donationId),
      sanitizeForFirestore({
        status: 'volunteer_assigned',
        assignedVolunteerId: volunteerId,
        assignedVolunteerName: volunteerName,
        updatedAt: nowIso,
      })
    );

    const ngoMsgId = `volunteer_accepted_${allocationId}_${Date.now()}`;
    await setDoc(
      doc(db, 'messages', ngoMsgId),
      sanitizeForFirestore({
        id: ngoMsgId,
        recipientId: alloc.ngoId,
        senderId: volunteerId,
        type: 'volunteer_assignment',
        title: 'Volunteer Accepted Assignment',
        message: `${volunteerName || 'Volunteer'} has accepted the food pickup assignment from ${alloc.donorName || 'Donor'}.`,
        allocationId,
        donationId: alloc.donationId,
        volunteerId,
        donorId: alloc.donorId,
        ngoId: alloc.ngoId,
        read: false,
        createdAt: nowIso,
      })
    );
  },

  denyAllocation: async (
    allocationId: string,
    volunteerId: string,
    volunteerName: string
  ): Promise<void> => {
    const allocRef = doc(db, 'allocations', allocationId);
    const allocSnap = await getDoc(allocRef);
    if (!allocSnap.exists()) throw new Error('Allocation not found.');

    const alloc = allocSnap.data() as Allocation;
    const nowIso = new Date().toISOString();

    await updateDoc(
      allocRef,
      sanitizeForFirestore({
        status: 'denied',
        volunteerResponse: 'denied',
        deniedAt: nowIso,
        updatedAt: nowIso,
      })
    );

    await updateDoc(
      doc(db, 'donations', alloc.donationId),
      sanitizeForFirestore({
        status: 'claimed',
        assignedVolunteerId: null,
        assignedVolunteerName: null,
        updatedAt: nowIso,
      })
    );

    const ngoMsgId = `volunteer_denied_${allocationId}_${Date.now()}`;
    await setDoc(
      doc(db, 'messages', ngoMsgId),
      sanitizeForFirestore({
        id: ngoMsgId,
        recipientId: alloc.ngoId,
        senderId: volunteerId,
        type: 'volunteer_assignment',
        title: 'Volunteer Declined Assignment',
        message: `${volunteerName || 'Volunteer'} has declined the food pickup assignment from ${alloc.donorName || 'Donor'}.`,
        allocationId,
        donationId: alloc.donationId,
        volunteerId,
        donorId: alloc.donorId,
        ngoId: alloc.ngoId,
        read: false,
        createdAt: nowIso,
      })
    );
  },

  getActiveVolunteerQr: async (
    allocationId: string
  ): Promise<{ qrToken: any | null; rawPayload: string | null }> => {
    const allocRef = doc(db, 'allocations', allocationId);
    let allocSnap = await getDoc(allocRef);
    if (!allocSnap.exists()) {
      const q = query(collection(db, 'allocations'), where('donationId', '==', allocationId), limit(1));
      const qSnap = await getDocs(q);
      if (!qSnap.empty) {
        allocSnap = qSnap.docs[0];
      } else {
        return { qrToken: null, rawPayload: null };
      }
    }

    const alloc = allocSnap.data();
    if (!alloc || !alloc.currentRawPayload) return { qrToken: null, rawPayload: null };

    if (alloc.qrExpiresAt && new Date(alloc.qrExpiresAt).getTime() < Date.now()) {
      return { qrToken: { ...alloc, status: 'expired' }, rawPayload: null };
    }

    return { qrToken: alloc, rawPayload: alloc.currentRawPayload };
  },

  rotateVolunteerQr: async (
    allocationId: string,
    volunteerId: string
  ): Promise<{ rawPayload: string; rawToken: string }> => {
    let allocRef = doc(db, 'allocations', allocationId);
    let allocSnap = await getDoc(allocRef);
    if (!allocSnap.exists()) {
      const q = query(collection(db, 'allocations'), where('donationId', '==', allocationId), limit(1));
      const qSnap = await getDocs(q);
      if (!qSnap.empty) {
        allocRef = qSnap.docs[0].ref;
        allocSnap = qSnap.docs[0];
      } else {
        throw new Error('Allocation not found.');
      }
    }

    const alloc = allocSnap.data();
    if (!alloc) throw new Error('Allocation data missing.');

    const rawToken = firestoreService.generateSecureToken();
    const tokenHash = firestoreService.hashToken(rawToken);
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 5 * 60 * 1000).toISOString();

    const rawPayloadObj: PickupQRPayload = {
      type: 'FOODLOOP_PICKUP',
      version: 1,
      allocationId: alloc.id || allocationId,
      volunteerId: alloc.volunteerId || volunteerId,
      donorId: alloc.donorId || 'donor-1',
      token: rawToken,
      issuedAt: now.toISOString(),
      expiresAt,
    };
    const rawPayload = JSON.stringify(rawPayloadObj);

    const updatedData = {
      qrTokenHash: tokenHash,
      qrIssuedAt: now.toISOString(),
      qrExpiresAt: expiresAt,
      qrVersion: (alloc.qrVersion || 1) + 1,
      currentRawPayload: rawPayload,
      currentRawToken: rawToken,
      updatedAt: now.toISOString(),
    };

    await updateDoc(allocRef, sanitizeForFirestore(updatedData));

    return { rawPayload, rawToken };
  },

  validateAndCompleteHandover: async (
    payload: PickupQRPayload,
    scannedByDonorId: string
  ): Promise<{
    success: boolean;
    message: string;
    handoverId?: string;
    donationId?: string;
    donorMessage?: string;
    volunteerMessage?: string;
    ngoMessage?: string;
  }> => {
    if (payload.expiresAt && new Date(payload.expiresAt).getTime() < Date.now()) {
      return { success: false, message: 'QR code expired.' };
    }

    const tokenHash = firestoreService.hashToken(payload.token);

    let allocDocRef = doc(db, 'allocations', payload.allocationId);
    let allocSnap = await getDoc(allocDocRef);

    if (!allocSnap.exists()) {
      const q = query(
        collection(db, 'allocations'),
        where('donationId', '==', payload.allocationId),
        limit(1)
      );
      const qSnap = await getDocs(q);
      if (!qSnap.empty) {
        allocDocRef = qSnap.docs[0].ref;
        allocSnap = qSnap.docs[0];
      } else {
        return { success: false, message: 'This QR code does not belong to this donation.' };
      }
    }

    try {
      const transactionResult = await runTransaction(db, async (transaction) => {
        const allocReadSnap = await transaction.get(allocDocRef);
        if (!allocReadSnap.exists()) {
          throw new Error('This QR code is not valid for this food pickup.');
        }

        const alloc = allocReadSnap.data() as Allocation & {
          qrTokenHash?: string;
          qrExpiresAt?: string;
          qrVersion?: number;
        };

        if (alloc.status === 'picked_up' || alloc.status === 'delivered') {
          throw new Error('This QR code has already been used.');
        }
        if (alloc.status === 'cancelled') {
          throw new Error('This food pickup has already been cancelled.');
        }
        if (alloc.qrExpiresAt && new Date(alloc.qrExpiresAt).getTime() < Date.now()) {
          throw new Error('QR code expired.');
        }

        if (payload.volunteerId && alloc.volunteerId && alloc.volunteerId !== payload.volunteerId) {
          throw new Error('Volunteer is not assigned to this donation.');
        }

        if (alloc.qrTokenHash && alloc.qrTokenHash !== tokenHash) {
          throw new Error('This QR code has already been used.');
        }

        const donationRef = doc(db, 'donations', alloc.donationId);
        const donationSnap = await transaction.get(donationRef);
        if (!donationSnap.exists()) {
          throw new Error('Donation listing not found.');
        }
        const donation = donationSnap.data() as DonationBatch;

        if (donation.status === 'delivered' || donation.status === 'cancelled') {
          throw new Error('This food pickup has already been completed or cancelled.');
        }

        const now = new Date();
        const nowIso = now.toISOString();

        const nextRawToken = firestoreService.generateSecureToken();
        const nextTokenHash = firestoreService.hashToken(nextRawToken);
        const nextExpiresAt = new Date(now.getTime() + 5 * 60 * 1000).toISOString();
        const nextQrVersion = (alloc.qrVersion || 1) + 1;

        const nextRawPayloadObj: PickupQRPayload = {
          type: 'FOODLOOP_PICKUP',
          version: 1,
          allocationId: alloc.id,
          volunteerId: alloc.volunteerId,
          donorId: alloc.donorId,
          token: nextRawToken,
          issuedAt: nowIso,
          expiresAt: nextExpiresAt,
        };
        const nextRawPayload = JSON.stringify(nextRawPayloadObj);

        transaction.update(allocDocRef, sanitizeForFirestore({
          status: 'picked_up',
          qrTokenHash: nextTokenHash,
          qrIssuedAt: nowIso,
          qrExpiresAt: nextExpiresAt,
          qrVersion: nextQrVersion,
          currentRawPayload: nextRawPayload,
          currentRawToken: nextRawToken,
          lastScannedAt: nowIso,
          lastScannedBy: scannedByDonorId,
          updatedAt: nowIso,
        }));

        transaction.update(donationRef, sanitizeForFirestore({
          status: 'picked_up',
          pickupTime: nowIso,
          updatedAt: nowIso,
        }));

        const handoverRef = doc(collection(db, 'handovers'));
        const handoverId = handoverRef.id;
        const handoverData: FoodHandover = {
          id: handoverId,
          allocationId: alloc.id,
          donationId: alloc.donationId,
          donorId: alloc.donorId,
          volunteerId: alloc.volunteerId,
          ngoId: alloc.ngoId,
          qrTokenId: tokenHash,
          status: 'completed',
          scannedAt: nowIso,
        };
        transaction.set(handoverRef, sanitizeForFirestore(handoverData));

        const donorMsgId = `pickup_verified_donor_${alloc.id}_v${alloc.qrVersion || 1}`;
        const volMsgId = `pickup_verified_vol_${alloc.id}_v${alloc.qrVersion || 1}`;
        const ngoMsgId = `pickup_verified_ngo_${alloc.id}_v${alloc.qrVersion || 1}`;

        const donorName = donation.donorName || 'Donor';
        const volunteerName = alloc.volunteerName || donation.assignedVolunteerName || 'Volunteer';
        const ngoName = donation.claimedByNgoName || 'NGO';

        transaction.set(doc(db, 'messages', donorMsgId), sanitizeForFirestore({
          id: donorMsgId,
          recipientId: alloc.donorId,
          senderId: alloc.volunteerId,
          type: 'pickup_verified',
          title: 'Pickup Verified',
          message: 'Your food donation pickup has been successfully verified by the assigned volunteer.',
          donationId: alloc.donationId,
          allocationId: alloc.id,
          handoverId,
          volunteerName,
          donorName,
          ngoName,
          read: false,
          createdAt: nowIso,
        }));

        transaction.set(doc(db, 'messages', volMsgId), sanitizeForFirestore({
          id: volMsgId,
          recipientId: alloc.volunteerId,
          senderId: alloc.donorId,
          type: 'pickup_verified',
          title: 'Scanning Successful',
          message: 'You have successfully collected the food from the donor. The pickup has been verified.',
          donationId: alloc.donationId,
          allocationId: alloc.id,
          handoverId,
          volunteerName,
          donorName,
          ngoName,
          read: false,
          createdAt: nowIso,
        }));

        transaction.set(doc(db, 'messages', ngoMsgId), sanitizeForFirestore({
          id: ngoMsgId,
          recipientId: alloc.ngoId,
          senderId: alloc.volunteerId,
          type: 'pickup_verified',
          title: 'Volunteer Pickup Confirmed',
          message: `The allocated volunteer ${volunteerName} has successfully collected the food from ${donorName} by scanning the QR code.`,
          donationId: alloc.donationId,
          allocationId: alloc.id,
          handoverId,
          volunteerName,
          donorName,
          ngoName,
          read: false,
          createdAt: nowIso,
        }));

        return {
          handoverId,
          donationId: alloc.donationId,
          donorMessage: 'Your food donation pickup has been successfully verified by the assigned volunteer.',
          volunteerMessage: 'You have successfully collected the food from the donor. The pickup has been verified.',
          ngoMessage: `The allocated volunteer ${volunteerName} has successfully collected the food from ${donorName} by scanning the QR code.`,
        };
      });

      return {
        success: true,
        message: 'Pickup Verified Successfully',
        ...transactionResult,
      };
    } catch (err: any) {
      return {
        success: false,
        message: err.message || 'Unable to verify QR code. Please check your internet connection and try again.',
      };
    }
  },

  // --- IN-APP MESSAGES SERVICE ---
  getUserMessages: async (userId: string): Promise<InAppMessage[]> => {
    const q = query(
      collection(db, 'messages'),
      where('recipientId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    const snap = await getDocs(q);
    const list: InAppMessage[] = [];
    snap.forEach((d) => list.push(d.data() as InAppMessage));
    return list;
  },

  subscribeToUserMessages: (userId: string, callback: (messages: InAppMessage[]) => void): Unsubscribe => {
    const q = query(
      collection(db, 'messages'),
      where('recipientId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    return onSnapshot(
      q,
      (snapshot) => {
        const list: InAppMessage[] = [];
        snapshot.forEach((d) => list.push({ ...d.data(), id: d.id } as InAppMessage));
        const uniqueMessages = Array.from(new Map(list.map((m) => [m.id, m])).values());
        callback(uniqueMessages);
      },
      (err) => console.warn('Messages listener error:', err)
    );
  },

  markMessageAsRead: async (messageId: string): Promise<void> => {
    await updateDoc(doc(db, 'messages', messageId), { read: true });
  },

  markAllMessagesAsRead: async (userId: string): Promise<void> => {
    const q = query(
      collection(db, 'messages'),
      where('recipientId', '==', userId),
      where('read', '==', false)
    );
    const snap = await getDocs(q);
    snap.forEach(async (d) => {
      await updateDoc(d.ref, { read: true });
    });
  },
};


