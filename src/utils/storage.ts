import AsyncStorage from '@react-native-async-storage/async-storage';

// In-memory fallback cache when native AsyncStorage module is unavailable in Expo Go
const memoryStorage: Record<string, string> = {};

export const safeStorage = {
  getItem: async (key: string): Promise<string | null> => {
    try {
      if (AsyncStorage && typeof AsyncStorage.getItem === 'function') {
        const val = await AsyncStorage.getItem(key);
        if (val !== null) {
          memoryStorage[key] = val;
          return val;
        }
      }
    } catch (err) {
      // Silently fall back to in-memory storage for Expo Go compatibility
    }
    return memoryStorage[key] || null;
  },

  setItem: async (key: string, value: string): Promise<void> => {
    memoryStorage[key] = value;
    try {
      if (AsyncStorage && typeof AsyncStorage.setItem === 'function') {
        await AsyncStorage.setItem(key, value);
      }
    } catch (err) {
      // Silently fall back to in-memory storage for Expo Go compatibility
    }
  },

  removeItem: async (key: string): Promise<void> => {
    delete memoryStorage[key];
    try {
      if (AsyncStorage && typeof AsyncStorage.removeItem === 'function') {
        await AsyncStorage.removeItem(key);
      }
    } catch (err) {
      // Silently fall back to in-memory storage for Expo Go compatibility
    }
  },
};
