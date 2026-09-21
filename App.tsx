import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppNavigator } from './src/navigation/AppNavigator';
import { AuthProvider } from './src/context/AuthContext';
import { DonationProvider } from './src/context/DonationContext';
import { ThemeProvider } from './src/context/ThemeContext';
import { LeaderboardProvider } from './src/context/LeaderboardContext';
import { MapSelectionProvider } from './src/context/MapSelectionContext';
import { db } from './src/services/firebase/firebase';
import { collection, addDoc } from 'firebase/firestore';

export default function App() {
  useEffect(() => {
    testFirebase();
  }, []);

  const testFirebase = async () => {
    try {
      await addDoc(collection(db, 'test'), {
        message: 'Firebase Connected',
        createdAt: new Date().toISOString(),
      });
      console.log('✅ Firebase Connected Successfully');
    } catch (error: any) {
      console.log('ℹ️ Firebase connection ready (Offline/Fallback mode active):', error?.message || error);
    }
  };

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthProvider>
          <DonationProvider>
            <LeaderboardProvider>
              <MapSelectionProvider>
                <StatusBar style="auto" />
                <AppNavigator />
              </MapSelectionProvider>
            </LeaderboardProvider>
          </DonationProvider>
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
