import {
  collection,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  getDocs,
  query,
  where,
  onSnapshot,
} from 'firebase/firestore';
import { db } from '../firebase/firebase';
import { VolunteerAssignment, VolunteerCandidate, AssignmentStatus } from '../../types/routing';
import { locationService } from '../location/locationService';
import { routeService } from './routeService';

export const volunteerAssignmentService = {
  /**
   * Intelligent Volunteer Ranking Algorithm
   * Computes weighted match score based on Distance, ETA, Rescue Score, and Workload.
   */
  rankVolunteers: (
    volunteers: VolunteerCandidate[],
    donorLat: number,
    donorLng: number
  ): VolunteerCandidate[] => {
    const scored = volunteers.map((vol) => {
      const distanceKm = locationService.calculateDistance(
        vol.latitude,
        vol.longitude,
        donorLat,
        donorLng
      );
      const etaMins = Math.ceil((distanceKm / 30) * 60);

      // Weights (total = 1.0)
      const distanceWeight = 0.35;
      const etaWeight = 0.25;
      const rescueScoreWeight = 0.20;
      const workloadWeight = 0.20;

      // Normalize components (higher is better)
      const distanceScore = Math.max(0, 100 - distanceKm * 5);
      const etaScore = Math.max(0, 100 - etaMins * 3);
      const rescueScoreNorm = Math.min(100, vol.rescueScore || 50);
      const workloadScore = Math.max(0, 100 - (vol.activeAssignmentsCount || 0) * 40);

      const matchScore = Math.round(
        distanceScore * distanceWeight +
          etaScore * etaWeight +
          rescueScoreNorm * rescueScoreWeight +
          workloadScore * workloadWeight
      );

      return {
        ...vol,
        distanceKm,
        etaMins,
        matchScore,
      };
    });

    // Sort by Match Score descending (highest score first)
    return scored.sort((a, b) => b.matchScore - a.matchScore);
  },

  /**
   * Assign nearest and highest-ranked available volunteer for a donation pickup
   */
  assignNearestVolunteer: async (
    donationId: string,
    donorLat: number,
    donorLng: number,
    ngoLat: number,
    ngoLng: number,
    donorAddress = 'Donor Pickup Location',
    ngoAddress = 'NGO Shelter Destination'
  ): Promise<VolunteerAssignment> => {
    // 1. Query available volunteers from Firestore or fallback pool
    const volunteersRef = collection(db, 'users');
    const q = query(volunteersRef, where('role', '==', 'volunteer'));
    let candidatesList: VolunteerCandidate[] = [];

    try {
      const snap = await getDocs(q);
      snap.forEach((docSnap) => {
        const data = docSnap.data();
        candidatesList.push({
          id: docSnap.id,
          name: data.displayName || data.name || 'Rescue Driver',
          phone: data.phoneNumber || '+1 (555) 019-2834',
          vehicle: data.vehicle || 'car',
          latitude: data.lat || donorLat + 0.008,
          longitude: data.lng || donorLng + 0.006,
          rescueScore: data.rescueScore || 85,
          activeAssignmentsCount: data.activeAssignments || 0,
          avgResponseTimeMins: data.avgResponseTime || 4,
          distanceKm: 0,
          etaMins: 0,
          matchScore: 0,
        });
      });
    } catch (e) {
      console.warn('[VolunteerAssignmentService] Firestore query fallback:', e);
    }

    if (candidatesList.length === 0) {
      // Fallback demo pool if Firestore has no active volunteers
      candidatesList = [
        {
          id: 'vol-alex-88',
          name: 'Alex Rivera (EcoVan)',
          phone: '+1 (555) 019-2834',
          vehicle: 'van',
          latitude: donorLat + 0.006,
          longitude: donorLng + 0.005,
          rescueScore: 94,
          activeAssignmentsCount: 0,
          avgResponseTimeMins: 3,
          distanceKm: 0,
          etaMins: 0,
          matchScore: 0,
        },
        {
          id: 'vol-sarah-42',
          name: 'Sarah Chen (EV Car)',
          phone: '+1 (555) 392-8810',
          vehicle: 'car',
          latitude: donorLat - 0.012,
          longitude: donorLng + 0.014,
          rescueScore: 88,
          activeAssignmentsCount: 1,
          avgResponseTimeMins: 5,
          distanceKm: 0,
          etaMins: 0,
          matchScore: 0,
        },
      ];
    }

    // 2. Rank candidates using intelligent algorithm
    const ranked = volunteerAssignmentService.rankVolunteers(candidatesList, donorLat, donorLng);
    const bestVol = ranked[0];

    // 3. Create route info
    const route = await routeService.calculateRoute(
      { latitude: bestVol.latitude, longitude: bestVol.longitude },
      { latitude: donorLat, longitude: donorLng }
    );

    const assignmentId = `assign-${donationId}`;
    const assignment: VolunteerAssignment = {
      id: assignmentId,
      donationId,
      volunteerId: bestVol.id,
      volunteerName: bestVol.name,
      vehicle: bestVol.vehicle,
      donorAddress,
      ngoAddress,
      donorLat,
      donorLng,
      ngoLat,
      ngoLng,
      status: 'Volunteer Assigned',
      estimatedArrival: `${route.durationMins} mins (${route.distanceKm} km)`,
      distanceRemainingKm: route.distanceKm,
      routeId: route.routeId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // 4. Save assignment into Firestore assignments & tracking collections
    await setDoc(doc(db, 'assignments', assignmentId), assignment, { merge: true });
    await setDoc(
      doc(db, 'tracking', assignmentId),
      {
        assignmentId,
        volunteerId: bestVol.id,
        currentLat: bestVol.latitude,
        currentLng: bestVol.longitude,
        status: 'Volunteer Assigned',
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );

    return assignment;
  },

  reassignVolunteer: async (assignmentId: string): Promise<VolunteerAssignment> => {
    const docRef = doc(db, 'assignments', assignmentId);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      const data = snap.data() as VolunteerAssignment;
      return volunteerAssignmentService.assignNearestVolunteer(
        data.donationId,
        data.donorLat,
        data.donorLng,
        data.ngoLat,
        data.ngoLng,
        data.donorAddress,
        data.ngoAddress
      );
    }
    throw new Error(`Assignment ${assignmentId} not found`);
  },

  cancelAssignment: async (assignmentId: string): Promise<void> => {
    const docRef = doc(db, 'assignments', assignmentId);
    await updateDoc(docRef, {
      status: 'Cancelled',
      updatedAt: new Date().toISOString(),
    });
  },

  completeAssignment: async (assignmentId: string): Promise<void> => {
    const docRef = doc(db, 'assignments', assignmentId);
    await updateDoc(docRef, {
      status: 'Completed',
      updatedAt: new Date().toISOString(),
    });
  },

  subscribeToAssignment: (
    assignmentId: string,
    callback: (assignment: VolunteerAssignment) => void
  ) => {
    const docRef = doc(db, 'assignments', assignmentId);
    return onSnapshot(docRef, (snap) => {
      if (snap.exists()) {
        callback(snap.data() as VolunteerAssignment);
      }
    });
  },
};
