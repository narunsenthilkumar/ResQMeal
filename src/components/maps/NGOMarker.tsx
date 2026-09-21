import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { MapMarkerItem } from '../../types/location';

interface NGOMarkerProps {
  marker: MapMarkerItem;
  onPress?: () => void;
}

export const NGOMarker: React.FC<NGOMarkerProps> = ({ marker, onPress }) => {
  if (Platform.OS === 'web') {
    return null;
  }

  const { Marker } = require('react-native-maps');

  return (
    <Marker
      coordinate={{ latitude: marker.latitude, longitude: marker.longitude }}
      title={marker.title}
      description={marker.description || 'NGO Relief Shelter Destination'}
      onPress={onPress}
    >
      <View style={styles.pinContainer}>
        <Text style={styles.emoji}>🏛️</Text>
      </View>
    </Marker>
  );
};

const styles = StyleSheet.create({
  pinContainer: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#9333EA',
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
