import React, { createContext, useContext, useState, useEffect } from 'react';
import { LeaderboardEntry } from '../types';
import { firestoreService } from '../services/firebase/firestoreService';

interface LeaderboardContextType {
  leaderboard: LeaderboardEntry[];
  isLoading: boolean;
  userRescueScore: number;
}

const DEFAULT_LEADERBOARD: LeaderboardEntry[] = [
  { rank: 1, id: '1', name: 'Metro Fresh Market & Bakery', score: 940, kgRescued: 1240, badge: '🥇 Gold Hero', role: 'donor' },
  { rank: 2, id: '2', name: 'Grand Hyatt Catering', score: 880, kgRescued: 980, badge: '🥈 Silver Hero', role: 'donor' },
  { rank: 3, id: '3', name: 'Hope Shelter Foundation', score: 850, kgRescued: 850, badge: '🥉 Bronze Hero', role: 'ngo' },
  { rank: 4, id: '4', name: 'Downtown Express Courier', score: 720, kgRescued: 720, badge: '⚡ Speedy Rescuer', role: 'volunteer' },
];

const LeaderboardContext = createContext<LeaderboardContextType | undefined>(undefined);

export const LeaderboardProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(DEFAULT_LEADERBOARD);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [userRescueScore, setUserRescueScore] = useState<number>(940);

  useEffect(() => {
    // Realtime Listener for Firestore Leaderboards
    const unsubscribe = firestoreService.subscribeToLeaderboard((remoteEntries) => {
      if (remoteEntries && remoteEntries.length > 0) {
        setLeaderboard(remoteEntries);
      }
    });
    return () => unsubscribe();
  }, []);

  return (
    <LeaderboardContext.Provider
      value={{
        leaderboard,
        isLoading,
        userRescueScore,
      }}
    >
      {children}
    </LeaderboardContext.Provider>
  );
};

export const useLeaderboard = () => {
  const context = useContext(LeaderboardContext);
  if (!context) {
    throw new Error('useLeaderboard must be used within a LeaderboardProvider');
  }
  return context;
};
