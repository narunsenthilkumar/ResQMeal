import { ImpactMetrics, DonationBatch } from '../../types';

export interface ImpactConversionFactors {
  co2KgPerFoodKg: number; // e.g. 1.9 kg CO2 per kg food saved
  waterLitersPerFoodKg: number; // e.g. 250 liters water saved per kg food saved
  servingsPerKg: number; // e.g. 2.2 servings per kg
}

export const DEFAULT_IMPACT_FACTORS: ImpactConversionFactors = {
  co2KgPerFoodKg: 1.9,
  waterLitersPerFoodKg: 250,
  servingsPerKg: 2.2,
};

export const impactService = {
  /**
   * Derive impact metrics from an array of actual donation batches.
   */
  calculateImpactFromDonations(
    donations: DonationBatch[],
    factors: ImpactConversionFactors = DEFAULT_IMPACT_FACTORS
  ): ImpactMetrics {
    if (!donations || donations.length === 0) {
      return {
        mealsRescued: 0,
        foodRescuedKg: 0,
        foodWastePreventedKg: 0,
        co2ReductionKg: 0,
        waterSavedLiters: 0,
        totalDonations: 0,
        totalDeliveries: 0,
      };
    }

    // Filter completed/delivered donations or all valid rescue entries
    const completed = donations.filter(
      (d) => d.status === 'delivered' || d.status === 'picked_up' || d.status === 'claimed'
    );

    const totalFoodKg = completed.reduce((acc, d) => acc + (d.totalKg || 0), 0);
    const totalServings = completed.reduce(
      (acc, d) => acc + (d.totalServings || Math.round((d.totalKg || 0) * factors.servingsPerKg)),
      0
    );

    const co2ReductionKg = Math.round(totalFoodKg * factors.co2KgPerFoodKg * 10) / 10;
    const waterSavedLiters = Math.round(totalFoodKg * factors.waterLitersPerFoodKg);
    const deliveredCount = donations.filter((d) => d.status === 'delivered').length;

    return {
      mealsRescued: totalServings,
      foodRescuedKg: totalFoodKg,
      foodWastePreventedKg: totalFoodKg,
      co2ReductionKg,
      waterSavedLiters,
      totalDonations: donations.length,
      totalDeliveries: deliveredCount,
    };
  },

  /**
   * Calculate single entity impact (e.g. for a specific donor, NGO, or volunteer)
   */
  calculateEntityImpact(
    donations: DonationBatch[],
    entityId: string,
    role: 'donor' | 'ngo' | 'volunteer'
  ): ImpactMetrics {
    const entityDonations = donations.filter((d) => {
      if (role === 'donor') return d.donorId === entityId;
      if (role === 'ngo') return d.claimedByNgoId === entityId;
      if (role === 'volunteer') return d.assignedVolunteerId === entityId;
      return false;
    });

    return this.calculateImpactFromDonations(entityDonations);
  },
};
