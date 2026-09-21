export const analyticsService = {
  logEvent: async (eventName: string, params?: Record<string, any>): Promise<void> => {
    try {
      console.log(`[Firebase Analytics Event]: ${eventName}`, params || {});
    } catch (e) {
      // Analytics fallback
    }
  },

  setUserProperties: async (properties: Record<string, any>): Promise<void> => {
    try {
      console.log('[Firebase Analytics UserProperties]:', properties);
    } catch (e) {
      // Fallback
    }
  },

  logScreenView: async (screenName: string): Promise<void> => {
    try {
      console.log(`[Firebase Analytics ScreenView]: ${screenName}`);
    } catch (e) {
      // Fallback
    }
  },
};
