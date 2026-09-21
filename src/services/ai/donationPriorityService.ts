import { DonationBatch, DonationPriority, PriorityLevel } from '../../types';

export const donationPriorityService = {
  /**
   * Calculate donation priority level and recommended action based on perishability and expiry.
   */
  calculatePriority(
    donation: DonationBatch,
    nearestNgoDistanceKm: number = 3.5,
    availableVolunteersCount: number = 5
  ): DonationPriority {
    const nowMs = Date.now();
    const expiryMs = new Date(donation.expiresAt || Date.now() + 4 * 3600 * 1000).getTime();
    const hoursRemaining = Math.max(0.1, (expiryMs - nowMs) / (1000 * 3600));

    // Perishability score factor based on food category
    let perishabilityFactor = 1.0;
    const category = donation.items?.[0]?.category || donation.category || 'prepared_meal';
    if (category === 'prepared_meal') perishabilityFactor = 1.8;
    else if (category === 'dairy') perishabilityFactor = 1.5;
    else if (category === 'bakery') perishabilityFactor = 1.2;
    else if (category === 'fresh_produce') perishabilityFactor = 1.1;
    else perishabilityFactor = 0.8; // packaged/ambient

    // Priority Score formula (0-100)
    // Expiry factor: <= 2 hours -> 50 pts, <= 4 hours -> 30 pts
    const expiryFactorScore = Math.min(60, (1 / hoursRemaining) * 45);
    const quantityScore = Math.min(20, ((donation.totalKg || 10) / 100) * 20);
    const distancePenalty = Math.min(15, (nearestNgoDistanceKm / 15) * 15);
    const volunteerBonus = availableVolunteersCount > 0 ? 10 : 0;

    const rawScore = (expiryFactorScore + quantityScore + distancePenalty + volunteerBonus) * perishabilityFactor;
    const priorityScore = Math.min(100, Math.max(5, Math.round(rawScore)));

    let priorityLevel: PriorityLevel = 'LOW';
    let recommendedAction = 'Standard dispatch queue.';
    let explainableReason = '';

    const mealsCount = donation.totalServings || Math.round((donation.totalKg || 10) * 2.2);
    const categoryName = (donation.category || donation.items?.[0]?.category || 'food').replace('_', ' ');

    if (priorityScore >= 80 || hoursRemaining <= 2) {
      priorityLevel = 'URGENT';
      recommendedAction = 'IMMEDIATE ACTION: Dispatch nearest volunteer within 15 minutes!';
      explainableReason = `High priority because pickup deadline is approaching in ${Math.round(hoursRemaining * 10) / 10}h and provides ${mealsCount} ${categoryName} meals.`;
    } else if (priorityScore >= 60 || hoursRemaining <= 4) {
      priorityLevel = 'HIGH';
      recommendedAction = 'High Priority: Assign nearby NGO and alert available drivers.';
      explainableReason = `High priority due to short shelf life (${Math.round(hoursRemaining * 10) / 10}h remaining) for ${mealsCount} meals.`;
    } else if (priorityScore >= 40 || hoursRemaining <= 8) {
      priorityLevel = 'MEDIUM';
      recommendedAction = 'Medium Priority: Normal assignment workflow within 2 hours.';
      explainableReason = `Medium priority: ${mealsCount} ${categoryName} meals with ${Math.round(hoursRemaining * 10) / 10}h pickup window.`;
    } else {
      priorityLevel = 'LOW';
      recommendedAction = 'Low Priority: Ample shelf life remaining. Standard dispatch.';
      explainableReason = `Low priority: Ample shelf life remaining (${Math.round(hoursRemaining * 10) / 10}h remaining).`;
    }

    return {
      donationId: donation.id,
      priorityScore,
      priorityLevel,
      perishabilityFactor,
      hoursRemaining: Math.round(hoursRemaining * 10) / 10,
      recommendedAction,
      explainableReason,
    };
  },
};
