import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, initializeAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { firebaseConfig } from './firebaseConfig';

let app: FirebaseApp;
if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApp();
}

// Initialize Auth with React Native persistence to prevent console warnings
let auth: Auth;
try {
  // @ts-ignore - getReactNativePersistence is exported by React Native entry point of firebase/auth
  const { getReactNativePersistence } = require('firebase/auth');
  if (typeof getReactNativePersistence === 'function') {
    auth = initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage),
    });
  } else {
    auth = getAuth(app);
  }
} catch {
  // initializeAuth throws if called more than once (e.g. during hot-reload)
  auth = getAuth(app);
}

const db: Firestore = getFirestore(app);

export { app, auth, db };
