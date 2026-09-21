import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  sendEmailVerification,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser,
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from './firebase';
import { User, UserRole } from '../../types';
import { authValidation } from '../../utils/authValidation';

export const authService = {
  /**
   * Real Email & Password Login against Firebase Authentication.
   * Throws real Firebase errors if credentials or connection fails.
   */
  loginWithEmail: async (email: string, pass: string): Promise<User> => {
    const normalizedEmail = authValidation.normalizeEmail(email);
    if (!normalizedEmail || !pass) {
      throw new Error('Email and password are required.');
    }

    // Authenticate strictly with Firebase Auth
    const cred = await signInWithEmailAndPassword(auth, normalizedEmail, pass);
    const uid = cred.user.uid;

    // Fetch user profile and role from Firestore using Firebase Auth UID
    const userDocRef = doc(db, 'users', uid);
    const userSnap = await getDoc(userDocRef);

    if (userSnap.exists()) {
      const userData = userSnap.data() as User;
      const updatedUser: User = {
        ...userData,
        id: uid,
      };

      // Update last login timestamp in Firestore
      await updateDoc(userDocRef, {
        lastLoginAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }).catch((e) => console.warn('Could not update lastLoginAt:', e));

      return updatedUser;
    }

    // Fallback document initialization if auth user exists in Firebase but profile document is missing
    const fallbackProfile: User = {
      id: uid,
      email: cred.user.email || normalizedEmail,
      name: cred.user.displayName || normalizedEmail.split('@')[0],
      role: 'donor', // Default fallback role
      createdAt: new Date().toISOString(),
      isVerified: true,
    };

    await setDoc(userDocRef, fallbackProfile).catch((e) => console.warn('Could not set initial user profile:', e));
    return fallbackProfile;
  },

  /**
   * Real Registration with Email & Password.
   * Creates account in Firebase Auth and stores profile in Firestore `users/{uid}`.
   */
  registerWithEmail: async (
    role: UserRole,
    email: string,
    pass: string,
    profileData: Partial<User> & Record<string, any>
  ): Promise<User> => {
    const normalizedEmail = authValidation.normalizeEmail(email);

    if (!normalizedEmail) {
      throw new Error('Please enter a valid email address.');
    }

    const valResult = authValidation.validatePassword(pass);
    if (!valResult.isValid) {
      throw new Error(
        'Password must contain at least 8 characters, an uppercase letter, a lowercase letter, and a number.'
      );
    }

    // 1. Create Firebase Auth User
    const cred = await createUserWithEmailAndPassword(auth, normalizedEmail, pass);
    const uid = cred.user.uid;
    const nowIso = new Date().toISOString();

    // 2. Build User Firestore Document
    const newUserProfile: User = {
      id: uid,
      email: cred.user.email || normalizedEmail,
      name: profileData.name || normalizedEmail.split('@')[0],
      role: role,
      phone: profileData.phone || '',
      createdAt: nowIso,
      isVerified: role === 'ngo' ? false : true,
    };

    // 3. Save to Firestore `users/{uid}`
    const userDocRef = doc(db, 'users', uid);
    await setDoc(userDocRef, {
      ...newUserProfile,
      ...profileData,
      id: uid,
      role: role,
      createdAt: nowIso,
      updatedAt: nowIso,
      lastLoginAt: nowIso,
    });

    // 4. Also save to role-specific collections (`donors/`, `ngos/`, `volunteers/`)
    try {
      if (role === 'donor') {
        await setDoc(doc(db, 'donors', uid), {
          id: uid,
          email: normalizedEmail,
          name: profileData.name || normalizedEmail.split('@')[0],
          businessName: profileData.businessName || profileData.name || 'Donor Business',
          businessType: profileData.businessType || 'restaurant',
          address: profileData.address || '',
          lat: profileData.lat || 37.7749,
          lng: profileData.lng || -122.4194,
          rescueScore: 0,
          totalDonationsCount: 0,
          totalKgRescued: 0,
          createdAt: nowIso,
        });
      } else if (role === 'ngo') {
        await setDoc(doc(db, 'ngos', uid), {
          id: uid,
          email: normalizedEmail,
          name: profileData.name || normalizedEmail.split('@')[0],
          organizationName: profileData.organizationName || profileData.name || 'NGO Organization',
          taxId: profileData.taxId || '',
          registrationNumber: profileData.registrationNumber || '',
          address: profileData.address || '',
          lat: profileData.lat || 37.7812,
          lng: profileData.lng || -122.4089,
          capacityPerDay: profileData.capacityPerDay || 200,
          beneficiariesCount: profileData.beneficiariesCount || 100,
          verificationStatus: 'pending',
          isVerified: false,
          createdAt: nowIso,
        });
      } else if (role === 'volunteer') {
        await setDoc(doc(db, 'volunteers', uid), {
          id: uid,
          email: normalizedEmail,
          name: profileData.name || normalizedEmail.split('@')[0],
          vehicleType: profileData.vehicleType || 'car',
          operatingArea: profileData.operatingArea || 'Downtown',
          lat: profileData.lat || 37.778,
          lng: profileData.lng || -122.415,
          isAvailable: true,
          totalDeliveries: 0,
          totalKmTraveled: 0,
          rating: 5.0,
          badgesUnlocked: ['new_rescuer'],
          createdAt: nowIso,
        });
      }
    } catch (err) {
      console.warn('Notice: Could not write role-specific collection:', err);
    }

    // 5. Send Firebase Email Verification
    try {
      if (cred.user) {
        await sendEmailVerification(cred.user);
      }
    } catch (e) {
      console.warn('Could not send verification email:', e);
    }

    return newUserProfile;
  },

  /**
   * Send Email Verification to current Firebase user.
   */
  sendVerificationEmail: async (): Promise<void> => {
    if (auth.currentUser) {
      await sendEmailVerification(auth.currentUser);
    } else {
      throw new Error('No user is currently signed in to send verification email.');
    }
  },

  /**
   * Real Password Reset email.
   */
  sendPasswordReset: async (email: string): Promise<void> => {
    const normalizedEmail = authValidation.normalizeEmail(email);
    if (!normalizedEmail) {
      throw new Error('Please enter a valid email address.');
    }
    await sendPasswordResetEmail(auth, normalizedEmail);
  },

  /**
   * Real Firebase Sign Out.
   */
  logoutUser: async (): Promise<void> => {
    await signOut(auth);
  },

  /**
   * Retrieve current Firebase User identity.
   */
  getCurrentUser: (): FirebaseUser | null => {
    return auth.currentUser;
  },

  /**
   * Retrieve user profile from Firestore `users/{uid}`.
   */
  getUserProfile: async (uid: string): Promise<User | null> => {
    try {
      const docRef = doc(db, 'users', uid);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        return { id: uid, ...snap.data() } as User;
      }
    } catch (err) {
      console.warn('Error fetching Firestore user profile:', err);
    }
    return null;
  },

  /**
   * Listen to Firebase Auth state changes.
   */
  onAuthStateChangedListener: (callback: (user: FirebaseUser | null) => void) => {
    return onAuthStateChanged(auth, callback);
  },
};
