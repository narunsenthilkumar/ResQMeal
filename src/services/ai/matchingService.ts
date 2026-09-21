import { MatchScore, NGOProfile, DonationBatch } from '../../types';
import { locationService } from '../location/locationService';

export interface MatchingWeights {
  distanceWeight: number; // 0.35
  capacityWeight: number; // 0.20
  foodCompatibilityWeight: number; // 0.20
  demandWeight: number; // 0.15
  availabilityWeight: number; // 0.10
}

export const DEFAULT_MATCHING_WEIGHTS: MatchingWeights = {
  distanceWeight: 0.35,
  capacityWeight: 0.20,
  foodCompatibilityWeight: 0.20,
  demandWeight: 0.15,
  availabilityWeight: 0.10,
};

export const matchingService = {
  /**
   * Rank suitable NGOs for a given food donation batch.
   * Returns a transparent breakdown of scores.
   */
  rankNgosForDonation(
    donation: Partial<DonationBatch>,
    ngos: NGOProfile[],
    weights: MatchingWeights = DEFAULT_MATCHING_WEIGHTS
  ): MatchScore[] {
    if (!ngos || ngos.length === 0 || !donation.donorLat || !donation.donorLng) {
      return [];
    }

    const donorLat = donation.donorLat;
    const donorLng = donation.donorLng;
    const foodKg = donation.totalKg || 10;

    const matches: MatchScore[] = ngos.map((ngo) => {
      // 1. Distance Score (decay over 20km)
      const distKm = locationService.calculateDistance(donorLat, donorLng, ngo.lat || donorLat, ngo.lng || donorLng);
      const distanceScore = Math.max(0, Math.round(100 - (distKm / 20) * 100));

      // 2. Capacity Score (Can NGO handle donation size relative to capacityPerDay?)
      const capacityRatio = ngo.capacityPerDay ? Math.min(1.0, (ngo.capacityPerDay - foodKg) / ngo.capacityPerDay) : 0.8;
      const capacityScore = Math.max(0, Math.round(capacityRatio * 100));

      // 3. Food Compatibility Score (Check verification & food handling)
      const isVerified = ngo.verificationStatus === 'verified';
      const foodCompatibilityScore = isVerified ? 95 : 60;

      // 4. Demand Score (Higher demand index based on beneficiaries served)
      const demandScore = Math.min(100, Math.round(((ngo.beneficiariesCount || 50) / 300) * 100));

      // 5. Availability & Verification Score
      const availabilityScore = isVerified ? 100 : 50;

      // Weighted total score calculation
      const matchScore = Math.round(
        distanceScore * weights.distanceWeight +
          capacityScore * weights.capacityWeight +
          foodCompatibilityScore * weights.foodCompatibilityWeight +
          demandScore * weights.demandWeight +
          availabilityScore * weights.availabilityWeight
      );

      return {
        ngoId: ngo.id,
        ngoName: ngo.organizationName || ngo.name,
        matchScore: Math.min(100, Math.max(0, matchScore)),
        distanceScore,
        capacityScore,
        foodCompatibilityScore,
        demandScore,
        availabilityScore,
        distanceKm: Math.round(distKm * 10) / 10,
      };
    });

    // Sort descending by matchScore
    return matches.sort((a, b) => b.matchScore - a.matchScore);
  },
};
