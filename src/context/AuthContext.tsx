import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/firebase/authService';
import { safeStorage } from '../utils/storage';
import { User, UserRole } from '../types';

const AUTH_SESSION_KEY = '@foodlink_user_profile_cache';

interface AuthContextType {
  user: User | null;
  role: UserRole;
  isAuthenticated: boolean;
  isLoading: boolean;
  authError: string | null;
  setAuthError: (err: string | null) => void;
  login: (email: string, pass: string) => Promise<User>;
  register: (role: UserRole, email: string, pass: string, profileData: Record<string, any>) => Promise<User>;
  sendPasswordReset: (email: string) => Promise<void>;
  sendVerificationEmail: () => Promise<void>;
  logout: () => Promise<void>;
  deleteAccount: () => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<void>;
  switchRole: (role: UserRole) => void; // Used for pre-login UI role tab selection
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<UserRole>('donor');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    // Single Source of Truth: Firebase Auth onAuthStateChanged listener
    const unsubscribe = authService.onAuthStateChangedListener(async (firebaseUser) => {
      if (firebaseUser) {
        try {
          // Fetch authenticated user profile & role from Firestore
          const profile = await authService.getUserProfile(firebaseUser.uid);
          if (profile) {
            setUser(profile);
            setRole(profile.role);
            await safeStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(profile));
          } else {
            // Document creation fallback if user exists in Auth but not Firestore
            const initialUser: User = {
              id: firebaseUser.uid,
              email: firebaseUser.email || '',
              name: firebaseUser.displayName || (firebaseUser.email ? firebaseUser.email.split('@')[0] : 'User'),
              role: role || 'donor',
              createdAt: new Date().toISOString(),
              isVerified: firebaseUser.emailVerified,
            };
            setUser(initialUser);
            setRole(initialUser.role);
          }
        } catch (e) {
          console.warn('Firestore profile load error:', e);
        }
      } else {
        setUser(null);
        await safeStorage.removeItem(AUTH_SESSION_KEY);
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Pre-login UI role tab selection
  const switchRole = (newRole: UserRole) => {
    if (!user) {
      setRole(newRole);
    }
  };

  const login = async (email: string, pass: string): Promise<User> => {
    setIsLoading(true);
    setAuthError(null);
    try {
      const loggedUser = await authService.loginWithEmail(email, pass);
      setUser(loggedUser);
      setRole(loggedUser.role);
      await safeStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(loggedUser));
      return loggedUser;
    } catch (err: any) {
      setUser(null);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (
    targetRole: UserRole,
    email: string,
    pass: string,
    profileData: Partial<User>
  ): Promise<User> => {
    setIsLoading(true);
    setAuthError(null);
    try {
      const newUser = await authService.registerWithEmail(targetRole, email, pass, profileData);
      setUser(newUser);
      setRole(targetRole);
      await safeStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(newUser));
      return newUser;
    } catch (err: any) {
      setUser(null);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const sendPasswordReset = async (email: string): Promise<void> => {
    setAuthError(null);
    await authService.sendPasswordReset(email);
  };

  const sendVerificationEmail = async (): Promise<void> => {
    await authService.sendVerificationEmail();
  };

  const logout = async (): Promise<void> => {
    setIsLoading(true);
    try {
      await authService.logoutUser();
    } finally {
      setUser(null);
      await safeStorage.removeItem(AUTH_SESSION_KEY);
      setIsLoading(false);
    }
  };

  const deleteAccount = async (): Promise<void> => {
    setIsLoading(true);
    try {
      await authService.logoutUser();
    } finally {
      setUser(null);
      await safeStorage.removeItem(AUTH_SESSION_KEY);
      setIsLoading(false);
    }
  };

  const updateProfile = async (data: Partial<User>): Promise<void> => {
    if (user) {
      const updated = { ...user, ...data };
      setUser(updated);
      await safeStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(updated));
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user?.role || role,
        isAuthenticated: !!user,
        isLoading,
        authError,
        setAuthError,
        login,
        register,
        sendPasswordReset,
        sendVerificationEmail,
        logout,
        deleteAccount,
        updateProfile,
        switchRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
