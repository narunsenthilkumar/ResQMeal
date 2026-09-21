module.exports = ({ config }) => {
  const googleMapsApiKey =
    process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ||
    'AIzaSyDb3ppNayHKYJWZFMZ7OD6Qh3dT_i-bNT4';

  return {
    ...config,
    name: config.name || 'ResQMeal',
    slug: config.slug || 'resqmeal',
    version: config.version || '1.0.0',
    orientation: 'portrait',
    icon: './assets/icon.png',
    userInterfaceStyle: 'light',
    plugins: [
      'expo-secure-store',
      'expo-camera',
      'expo-image-picker',
      [
        'expo-location',
        {
          locationWhenInUsePermission:
            'ResQMeal requires your location to display nearby food donations.',
        },
      ],
      [
        'react-native-maps',
        {
          androidGoogleMapsApiKey: googleMapsApiKey,
          iosGoogleMapsApiKey: googleMapsApiKey,
        },
      ],
    ],
    ios: {
      ...(config.ios || {}),
      supportsTablet: true,
      config: {
        googleMapsApiKey: googleMapsApiKey,
      },
      infoPlist: {
        NSLocationWhenInUseUsageDescription:
          'ResQMeal requires your location to display nearby food donations and optimize rescue routes.',
      },
    },
    android: {
      ...(config.android || {}),
      config: {
        googleMaps: {
          apiKey: googleMapsApiKey,
        },
      },
      permissions: [
        'android.permission.ACCESS_FINE_LOCATION',
        'android.permission.ACCESS_COARSE_LOCATION',
        'android.permission.CAMERA',
        'android.permission.RECORD_AUDIO',
      ],
      package: 'com.narun_23.resqmeal',
    },
    web: {
      favicon: './assets/favicon.png',
    },
    extra: {
      eas: {
        projectId: 'f9453510-c63f-4fad-a047-e37c0f38e25f',
      },
    },
  };
};
