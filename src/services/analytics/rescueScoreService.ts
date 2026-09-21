import { RescueScore, RescueScoreWeights, UserRole } from '../../types';
import { db } from '../firebase/firebase';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';

export const DEFAULT_RESCUE_SCORE_WEIGHTS: RescueScoreWeights = {
  mealsDonatedWeight: 0.30,
  consistencyWeight: 0.20,
  wasteReductionWeight: 0.20,
  successfulPickupsWeight: 0.15,
  timelyPickupsWeight: 0.15,
};

export const rescueScoreService = {
  /**
   * Calculates the Rescue Score (0-1000 max) based on activity metrics and configurable weights.
   */
  calculateScore(
    metrics: {
      totalMeals: number;
      donationStreakDays: number;
      totalKgRescued: number;
      successfulPickups: number;
      timelyPickups: number;
      totalAttemptedPickups: number;
    },
    weights: RescueScoreWeights = DEFAULT_RESCUE_SCORE_WEIGHTS
  ): RescueScore {
    // 1. Meals Donated Score (0-1000 scale benchmark: 1000 meals = 1000 pts)
    const rawMeals = Math.min(1000, (metrics.totalMeals / 500) * 1000);

    // 2. Consistency Score (0-1000 scale benchmark: 30 days streak = 1000 pts)
    const rawConsistency = Math.min(1000, (metrics.donationStreakDays / 30) * 1000);

    // 3. Waste Reduction Score (0-1000 scale benchmark: 500kg = 1000 pts)
    const rawWaste = Math.min(1000, (metrics.totalKgRescued / 300) * 1000);

    // 4. Successful Pickups Score (0-1000 scale benchmark: 50 successful = 1000 pts)
    const rawSuccess = Math.min(1000, (metrics.successfulPickups / 50) * 1000);

    // 5. Timely Pickups Score (Percentage of timely pickups)
    const timelyRate =
      metrics.totalAttemptedPickups > 0
        ? metrics.timelyPickups / metrics.totalAttemptedPickups
        : 1.0;
    const rawTimely = timelyRate * 1000;

    // Weighted combined sum
    const totalScore = Math.round(
      rawMeals * weights.mealsDonatedWeight +
        rawConsistency * weights.consistencyWeight +
        rawWaste * weights.wasteReductionWeight +
        rawSuccess * weights.successfulPickupsWeight +
        rawTimely * weights.timelyPickupsWeight
    );

    const boundedScore = Math.min(1000, Math.max(0, totalScore));

    // Determine badge title
    let badgeTitle = 'New Rescuer';
    let badge: any = 'new_rescuer';
    if (boundedScore >= 900) {
      badgeTitle = 'Food Hero';
      badge = 'food_hero';
    } else if (boundedScore >= 750) {
      badgeTitle = 'Gold Rescuer';
      badge = 'gold';
    } else if (boundedScore >= 500) {
      badgeTitle = 'Silver Rescuer';
      badge = 'silver';
    } else if (boundedScore >= 250) {
      badgeTitle = 'Bronze Rescuer';
      badge = 'bronze';
    }

    return {
      userId: '',
      role: 'donor',
      score: boundedScore,
      badge,
      badgeTitle,
      mealsDonatedScore: Math.round(rawMeals),
      consistencyScore: Math.round(rawConsistency),
      wasteReductionScore: Math.round(rawWaste),
      successfulPickupsScore: Math.round(rawSuccess),
      timelyPickupsScore: Math.round(rawTimely),
      lastCalculatedAt: new Date().toISOString(),
    };
  },

  /**
   * Save or update rescue score in Firestore `rescueScores` collection
   */
  async saveRescueScore(userId: string, role: UserRole, scoreData: RescueScore): Promise<void> {
    try {
      const docRef = doc(db, 'rescueScores', userId);
      await setDoc(
        docRef,
        {
          ...scoreData,
          userId,
          role,
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );

      // Also update the rescueScore field in donor profile
      if (role === 'donor') {
        const donorRef = doc(db, 'donors', userId);
        await updateDoc(donorRef, {
          rescueScore: scoreData.score,
          updatedAt: new Date().toISOString(),
        }).catch(() => {});
      }
    } catch (error) {
      console.warn('Error saving rescue score to Firestore:', error);
    }
  },

  /**
   * Get cached or calculated rescue score from Firestore
   */
  async getRescueScore(userId: string): Promise<RescueScore | null> {
    try {
      const docRef = doc(db, 'rescueScores', userId);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        return snap.data() as RescueScore;
      }
    } catch (error) {
      console.warn('Error fetching rescue score:', error);
    }
    return null;
  },
};
