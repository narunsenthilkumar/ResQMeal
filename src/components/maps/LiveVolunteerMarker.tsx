import React, { useEffect, useState, memo } from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { LocationCoordinates } from '../../types/location';

interface LiveVolunteerMarkerProps {
  coordinate: LocationCoordinates;
  title?: string;
  heading?: number;
  onVolunteerMoved?: (coords: LocationCoordinates) => void;
}

export const LiveVolunteerMarkerComponent: React.FC<LiveVolunteerMarkerProps> = ({
  coordinate,
  title = 'Volunteer Rescue Driver',
  heading = 0,
  onVolunteerMoved,
}) => {
  const [currentPos, setCurrentPos] = useState<LocationCoordinates>(coordinate);

  useEffect(() => {
    setCurrentPos(coordinate);
    if (onVolunteerMoved) {
      onVolunteerMoved(coordinate);
    }
  }, [coordinate.latitude, coordinate.longitude, onVolunteerMoved]);

  if (Platform.OS === 'web') {
    try {
      const { MarkerF } = require('@react-google-maps/api');
      return (
        <MarkerF
          position={{ lat: currentPos.latitude, lng: currentPos.longitude }}
          title={title}
          icon={{
            url: 'http://maps.google.com/mapfiles/ms/icons/red-dot.png',
          }}
        />
      );
    } catch (e) {
      return null;
    }
  }

  const { Marker } = require('react-native-maps');

  return (
    <Marker
      coordinate={{ latitude: currentPos.latitude, longitude: currentPos.longitude }}
      title={title}
      description="Live GPS Tracking Active"
    >
      <View style={[styles.markerCircle, { transform: [{ rotate: `${heading}deg` }] }]}>
        <Text style={styles.icon}>🚗</Text>
      </View>
    </Marker>
  );
};

export const LiveVolunteerMarker = memo(LiveVolunteerMarkerComponent);

const styles = StyleSheet.create({
  markerCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#DC2626',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
  },
  icon: { fontSize: 18 },
});
