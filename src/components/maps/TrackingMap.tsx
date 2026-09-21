import React, { useEffect, useState, useRef, memo } from 'react';
import { View, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { LocationCoordinates } from '../../types/location';
import { RouteInfo, LiveTrackingData, AssignmentStatus, RouteMapRef } from '../../types/routing';
import { trackingService } from '../../services/tracking/trackingService';
import { routeService } from '../../services/maps/routeService';
import { RouteMap } from './RouteMap';
import { LiveVolunteerMarker } from './LiveVolunteerMarker';
import { ETAIndicator } from './ETAIndicator';
import { Navigation, Compass, RefreshCw } from 'lucide-react-native';

interface TrackingMapProps {
  assignmentId: string;
  volunteerId: string;
  origin: LocationCoordinates;
  destination: LocationCoordinates;
  onVolunteerMoved?: (coords: LocationCoordinates) => void;
  onETAChanged?: (etaMins: number) => void;
  onRouteUpdated?: (routeInfo: RouteInfo) => void;
  onStatusChanged?: (status: AssignmentStatus) => void;
  style?: any;
}

export const TrackingMapComponent: React.FC<TrackingMapProps> = ({
  assignmentId,
  volunteerId,
  origin,
  destination,
  onVolunteerMoved,
  onETAChanged,
  onRouteUpdated,
  onStatusChanged,
  style,
}) => {
  const { colors } = useTheme();
  const routeMapRef = useRef<RouteMapRef>(null);

  const [volunteerCoords, setVolunteerCoords] = useState<LocationCoordinates>({
    latitude: origin.latitude + 0.003,
    longitude: origin.longitude + 0.002,
  });
  const [heading, setHeading] = useState<number>(0);
  const [etaMins, setEtaMins] = useState<number>(8);
  const [distanceKm, setDistanceKm] = useState<number>(1.4);
  const [trafficStatus, setTrafficStatus] = useState<'normal' | 'moderate' | 'heavy'>('normal');
  const [routeInfo, setRouteInfo] = useState<RouteInfo | null>(null);

  useEffect(() => {
    // 1. Calculate initial route
    routeService.calculateRoute(origin, destination, assignmentId).then((rInfo) => {
      setRouteInfo(rInfo);
      setDistanceKm(rInfo.distanceKm);
      setEtaMins(rInfo.durationMins);
      if (onRouteUpdated) onRouteUpdated(rInfo);
    });

    // 2. REAL-TIME: Listen to volunteer live tracking updates via Firestore onSnapshot
    const unsubTracking = trackingService.listenVolunteer(assignmentId || volunteerId, (data) => {
      const newCoords = { latitude: data.latitude, longitude: data.longitude };
      setVolunteerCoords(newCoords);
      if (data.heading) setHeading(data.heading);

      if (onVolunteerMoved) onVolunteerMoved(newCoords);
      if (data.status && onStatusChanged) onStatusChanged(data.status);

      // Recalculate ETA dynamically when volunteer moves
      const newDist = routeService.calculateDistance(
        data.latitude,
        data.longitude,
        destination.latitude,
        destination.longitude
      );
      const newEta = routeService.calculateETA(newDist);
      setDistanceKm(newDist);
      setEtaMins(newEta);

      if (onETAChanged) onETAChanged(newEta);
    });

    return () => {
      if (unsubTracking) unsubTracking();
    };
  }, [assignmentId, volunteerId, origin, destination]);

  const handleCenterVolunteer = () => {
    if (routeMapRef.current) {
      routeMapRef.current.updateVolunteerMarker(volunteerCoords);
      routeMapRef.current.focusRoute();
    }
  };

  return (
    <View style={[styles.container, style]}>
      {/* Base Polyline & Markers Map */}
      <RouteMap
        ref={routeMapRef}
        origin={origin}
        destination={destination}
        volunteerLocation={volunteerCoords}
        routeInfo={routeInfo}
        style={{ height: '100%' }}
      />

      {/* Floating Live ETA Chip Overlay */}
      <View style={styles.etaOverlay}>
        <ETAIndicator
          etaMins={etaMins}
          distanceKm={distanceKm}
          trafficStatus={trafficStatus}
          onETAChanged={onETAChanged}
        />
      </View>

      {/* Floating Map Re-center Controls */}
      <View style={styles.controlsOverlay}>
        <TouchableOpacity
          style={[styles.controlBtn, { backgroundColor: colors.surfaceContainerHigh }]}
          onPress={handleCenterVolunteer}
        >
          <Navigation size={18} color={colors.primary} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

export const TrackingMap = memo(TrackingMapComponent);

const styles = StyleSheet.create({
  container: { height: 360, width: '100%', borderRadius: 20, overflow: 'hidden', position: 'relative' },
  etaOverlay: { position: 'absolute', top: 14, left: 14, zIndex: 20 },
  controlsOverlay: { position: 'absolute', right: 14, bottom: 20, gap: 8, zIndex: 20 },
  controlBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
});
