import React, { createContext, useContext, useState, useEffect } from 'react';
import { safeStorage } from '../utils/storage';
import { COLORS as defaultColors } from '../theme/theme';

const THEME_STORAGE_KEY = '@foodlink_theme_mode';

export const LIGHT_COLORS = {
  ...defaultColors,
  // Brand & Core Colors tuned for high contrast & legibility on light background
  primary: '#15803D',             // Vibrant deep emerald green (WCAG AAA contrast on light)
  primaryContainer: '#DCFCE7',    // Soft light mint green background
  onPrimary: '#FFFFFF',           // Crisp white text on primary button
  onPrimaryContainer: '#14532D',  // Deep forest green text on primary container
  primaryFixed: '#16A34A',
  primaryFixedDim: '#15803D',

  secondary: '#C2410C',           // Rich warm terracotta orange (WCAG AAA contrast on light)
  secondaryContainer: '#FFEDD5',  // Warm light peach background
  onSecondary: '#FFFFFF',         // White text on secondary button
  onSecondaryContainer: '#7C2D12',
  secondaryFixed: '#EA580C',
  secondaryFixedDim: '#C2410C',

  tertiary: '#4338CA',            // Rich indigo blue
  tertiaryContainer: '#E0E7FF',   // Light indigo background
  onTertiary: '#FFFFFF',
  onTertiaryContainer: '#1E1B4B',

  // Surfaces & Backgrounds
  background: '#F8FAFC',          // Very clean soft slate/white background
  onBackground: '#0F172A',        // Deep dark slate text
  surface: '#FFFFFF',             // Pure white cards
  onSurface: '#0F172A',           // Deep dark slate heading text
  surfaceVariant: '#E2E8F0',
  onSurfaceVariant: '#475569',    // Slate 600 body text (high contrast readable)

  // Surface Containers (Tonal Elevation for Light Mode)
  surfaceDim: '#E2E8F0',
  surfaceBright: '#FFFFFF',
  surfaceContainerLowest: '#FFFFFF',
  surfaceContainerLow: '#F8FAFC',  // Clean light container
  surfaceContainer: '#FFFFFF',     // Pure white card background
  surfaceContainerHigh: '#F1F5F9', // Soft light slate elevated container
  surfaceContainerHighest: '#E2E8F0', // Light slate chip/input background

  // Outlines & Borders
  outline: '#94A3B8',
  outlineVariant: '#E2E8F0',

  // Status & Semantic
  error: '#DC2626',               // Crimson Red
  onError: '#FFFFFF',
  errorContainer: '#FEE2E2',      // Soft red background
  onErrorContainer: '#991B1B',   // Dark red text

  // Glassmorphism & Accents
  glassBorder: 'rgba(0, 0, 0, 0.08)',
  glassBg: 'rgba(255, 255, 255, 0.90)',
};

export const DARK_COLORS = {
  ...defaultColors,
};

interface ThemeContextType {
  isDarkMode: boolean;
  colors: typeof defaultColors;
  toggleTheme: () => void;
  setDarkMode: (isDark: boolean) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isDarkMode, setIsDarkMode] = useState<boolean>(true);

  useEffect(() => {
    const loadSavedTheme = async () => {
      const saved = await safeStorage.getItem(THEME_STORAGE_KEY);
      if (saved !== null) {
        setIsDarkMode(saved === 'dark');
      }
    };
    loadSavedTheme();
  }, []);

  const toggleTheme = async () => {
    const nextMode = !isDarkMode;
    setIsDarkMode(nextMode);
    await safeStorage.setItem(THEME_STORAGE_KEY, nextMode ? 'dark' : 'light');
  };

  const setDarkMode = async (isDark: boolean) => {
    setIsDarkMode(isDark);
    await safeStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
  };

  const colors = isDarkMode ? DARK_COLORS : LIGHT_COLORS;

  return (
    <ThemeContext.Provider value={{ isDarkMode, colors, toggleTheme, setDarkMode }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
