import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { MapMarkerItem } from '../../types/location';

interface VolunteerMarkerProps {
  marker: MapMarkerItem;
  onPress?: () => void;
}

export const VolunteerMarker: React.FC<VolunteerMarkerProps> = ({ marker, onPress }) => {
  if (Platform.OS === 'web') {
    // Web rendering helper
    return null;
  }

  // Native react-native-maps import
  const { Marker } = require('react-native-maps');

  return (
    <Marker
      coordinate={{ latitude: marker.latitude, longitude: marker.longitude }}
      title={marker.title}
      description={marker.description || 'Volunteer Rescue Driver'}
      onPress={onPress}
    >
      <View style={styles.pinContainer}>
        <Text style={styles.emoji}>🚗</Text>
      </View>
    </Marker>
  );
};

const styles = StyleSheet.create({
  pinContainer: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#0284C7',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 5,
  },
  emoji: { fontSize: 18 },
});
