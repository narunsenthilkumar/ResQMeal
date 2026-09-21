import { Badge, BadgeTier } from '../../types';
import { db } from '../firebase/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

export const ALL_BADGES: Badge[] = [
  {
    id: 'badge-new',
    code: 'new_rescuer',
    title: 'New Rescuer',
    description: 'Welcome to FoodLink! Started your food rescue journey.',
    icon: '🌱',
    minScore: 0,
  },
  {
    id: 'badge-bronze',
    code: 'bronze',
    title: 'Bronze Rescuer',
    description: 'Achieved 250+ Rescue Score points! Consistently saving food.',
    icon: '🥉',
    minScore: 250,
  },
  {
    id: 'badge-silver',
    code: 'silver',
    title: 'Silver Rescuer',
    description: 'Achieved 500+ Rescue Score points! Dedicated community impact leader.',
    icon: '🥈',
    minScore: 500,
  },
  {
    id: 'badge-gold',
    code: 'gold',
    title: 'Gold Rescuer',
    description: 'Achieved 750+ Rescue Score points! Outstanding food waste warrior.',
    icon: '🥇',
    minScore: 750,
  },
  {
    id: 'badge-hero',
    code: 'food_hero',
    title: 'Food Hero',
    description: 'Pinnacle of Impact! Achieved 900+ Rescue Score points.',
    icon: '👑',
    minScore: 900,
  },
];

export const badgeService = {
  /**
   * Evaluate which badges are unlocked based on Rescue Score.
   */
  evaluateBadges(rescueScore: number): Badge[] {
    const now = new Date().toISOString();
    return ALL_BADGES.map((b) => {
      const isUnlocked = rescueScore >= b.minScore;
      return {
        ...b,
        isUnlocked,
        unlockedAt: isUnlocked ? now : undefined,
      };
    });
  },

  /**
   * Save unlocked badges for a user into Firestore `badges` collection.
   */
  async saveUnlockedBadges(userId: string, rescueScore: number): Promise<Badge[]> {
    const evaluated = this.evaluateBadges(rescueScore);
    const unlockedCodes = evaluated.filter((b) => b.isUnlocked).map((b) => b.code);

    try {
      const docRef = doc(db, 'badges', userId);
      await setDoc(
        docRef,
        {
          userId,
          rescueScore,
          unlockedBadges: unlockedCodes,
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );
    } catch (err) {
      console.warn('Error saving badges to Firestore:', err);
    }

    return evaluated;
  },

  /**
   * Get user's unlocked badges from Firestore.
   */
  async getUserBadges(userId: string, currentScore: number = 0): Promise<Badge[]> {
    try {
      const docRef = doc(db, 'badges', userId);
      const snap = await getDoc(docRef);

      if (snap.exists() && snap.data().unlockedBadges) {
        const unlockedCodes: string[] = snap.data().unlockedBadges;
        return ALL_BADGES.map((b) => ({
          ...b,
          isUnlocked: unlockedCodes.includes(b.code) || currentScore >= b.minScore,
        }));
      }
    } catch (err) {
      console.warn('Error fetching badges from Firestore:', err);
    }

    return this.evaluateBadges(currentScore);
  },
};
