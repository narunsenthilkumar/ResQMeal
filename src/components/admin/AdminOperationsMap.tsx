import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Text, Platform } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { firestoreService } from '../../services/firebase/firestoreService';
import { locationService } from '../../services/location/locationService';
import { useLocation } from '../../hooks/useLocation';
import { MapMarkerItem } from '../../types/location';

const GOOGLE_MAPS_API_KEY =
  process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || 'AIzaSyDb3ppNayHKYJWZFMZ7OD6Qh3dT_i-bNT4';

export interface AdminOperationsMapProps {
  height?: number;
  filterType?: string;
  onMarkerPress?: (item: any) => void;
}

export const AdminOperationsMap: React.FC<AdminOperationsMapProps> = ({
  height = 420,
  filterType = 'ALL',
  onMarkerPress,
}) => {
  const { colors } = useTheme();
  const { location } = useLocation(true);

  const [donors, setDonors] = useState<any[]>([]);
  const [ngos, setNgos] = useState<any[]>([]);
  const [volunteers, setVolunteers] = useState<any[]>([]);

  const adminLat = location?.latitude || 37.7749;
  const adminLng = location?.longitude || -122.4194;

  useEffect(() => {
    // 1. Subscribe to nearby Donors & NGOs
    const unsubNearby = locationService.subscribeToNearbyEntities(adminLat, adminLng, 25, (data) => {
      setDonors(data.donors || []);
      setNgos(data.ngos || []);
    });

    // 2. Real-time Firestore subscription for Volunteers using onSnapshot()
    const unsubVolunteers = firestoreService.subscribeToVolunteers((volList) => {
      setVolunteers(volList);
    });

    return () => {
      if (unsubNearby) unsubNearby();
      if (unsubVolunteers) unsubVolunteers();
    };
  }, [adminLat, adminLng]);

  // Combine markers with marker colors:
  // DONOR = Green
  // NGO = Blue
  // AVAILABLE VOLUNTEER = Orange
  // ACTIVE VOLUNTEER = Purple
  // ADMIN = Red

  const shouldShowDonors = filterType === 'ALL' || filterType === 'DONORS' || filterType === 'ACTIVE_DONATIONS';
  const shouldShowNgos = filterType === 'ALL' || filterType === 'NGOS' || filterType === 'PENDING_REQUESTS';
  const shouldShowVolunteers =
    filterType === 'ALL' ||
    filterType === 'VOLUNTEERS' ||
    filterType === 'AVAILABLE_VOLUNTEERS' ||
    filterType === 'ACTIVE_VOLUNTEERS' ||
    filterType === 'ACTIVE_DELIVERIES';

  return (
    <View style={[styles.container, { height, borderColor: colors.outlineVariant, backgroundColor: colors.surfaceContainerLow }]}>
      {/* Map Header Legend */}
      <View style={[styles.legendBar, { backgroundColor: colors.surfaceContainerHigh }]}>
        <Text style={[styles.legendTitle, { color: colors.onSurface }]}>Live Operations Map</Text>
        <View style={styles.legendItems}>
          <View style={styles.legendPair}>
            <View style={[styles.dot, { backgroundColor: '#16A34A' }]} />
            <Text style={[styles.legendText, { color: colors.onSurfaceVariant }]}>Donor</Text>
          </View>
          <View style={styles.legendPair}>
            <View style={[styles.dot, { backgroundColor: '#2563EB' }]} />
            <Text style={[styles.legendText, { color: colors.onSurfaceVariant }]}>NGO</Text>
          </View>
          <View style={styles.legendPair}>
            <View style={[styles.dot, { backgroundColor: '#EA580C' }]} />
            <Text style={[styles.legendText, { color: colors.onSurfaceVariant }]}>Avail Vol</Text>
          </View>
          <View style={styles.legendPair}>
            <View style={[styles.dot, { backgroundColor: '#9333EA' }]} />
            <Text style={[styles.legendText, { color: colors.onSurfaceVariant }]}>Active Vol</Text>
          </View>
          <View style={styles.legendPair}>
            <View style={[styles.dot, { backgroundColor: '#DC2626' }]} />
            <Text style={[styles.legendText, { color: colors.onSurfaceVariant }]}>Admin</Text>
          </View>
        </View>
      </View>

      {/* Cross-Platform Web / Native Rendering */}
      {Platform.OS === 'web' ? (
        (() => {
          try {
            const { GoogleMap, LoadScript, MarkerF } = require('@react-google-maps/api');
            return (
              <LoadScript googleMapsApiKey={GOOGLE_MAPS_API_KEY}>
                <GoogleMap
                  mapContainerStyle={{ width: '100%', height: '100%' }}
                  center={{ lat: adminLat, lng: adminLng }}
                  zoom={13}
                  options={{ disableDefaultUI: true }}
                >
                  {/* Admin Location Marker (Red) */}
                  <MarkerF
                    position={{ lat: adminLat, lng: adminLng }}
                    title="Admin Command Center"
                    icon={{ url: 'http://maps.google.com/mapfiles/ms/icons/red-dot.png' }}
                  />

                  {/* Donor Markers (Green) */}
                  {shouldShowDonors &&
                    donors.map((d) => (
                      <MarkerF
                        key={`donor-${d.id}`}
                        position={{ lat: d.latitude || d.lat, lng: d.longitude || d.lng }}
                        title={`${d.businessName || d.name} (Donor)`}
                        icon={{ url: 'http://maps.google.com/mapfiles/ms/icons/green-dot.png' }}
                        onClick={() => onMarkerPress && onMarkerPress({ type: 'donor', data: d })}
                      />
                    ))}

                  {/* NGO Markers (Blue) */}
                  {shouldShowNgos &&
                    ngos.map((n) => (
                      <MarkerF
                        key={`ngo-${n.id}`}
                        position={{ lat: n.latitude || n.lat, lng: n.longitude || n.lng }}
                        title={`${n.ngoName || n.organizationName || n.name} (NGO)`}
                        icon={{ url: 'http://maps.google.com/mapfiles/ms/icons/blue-dot.png' }}
                        onClick={() => onMarkerPress && onMarkerPress({ type: 'ngo', data: n })}
                      />
                    ))}

                  {/* Volunteer Markers (Orange = Available, Purple = Active) */}
                  {shouldShowVolunteers &&
                    volunteers.map((v) => {
                      const isAvailable = v.isAvailable;
                      const vLat = v.currentLocation?.latitude || v.lat || adminLat + 0.005;
                      const vLng = v.currentLocation?.longitude || v.lng || adminLng + 0.005;
                      const dotUrl = isAvailable
                        ? 'http://maps.google.com/mapfiles/ms/icons/orange-dot.png'
                        : 'http://maps.google.com/mapfiles/ms/icons/purple-dot.png';

                      return (
                        <MarkerF
                          key={`vol-${v.id}`}
                          position={{ lat: vLat, lng: vLng }}
                          title={`${v.name} (${isAvailable ? 'Available' : 'Active Mission'})`}
                          icon={{ url: dotUrl }}
                          onClick={() => onMarkerPress && onMarkerPress({ type: 'volunteer', data: v })}
                        />
                      );
                    })}
                </GoogleMap>
              </LoadScript>
            );
          } catch (e) {
            return (
              <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <Text style={{ color: colors.onSurface }}>Loading Web Map...</Text>
              </View>
            );
          }
        })()
      ) : (
        (() => {
          const MapViewNative = require('react-native-maps').default;
          const { Marker, PROVIDER_GOOGLE } = require('react-native-maps');
          return (
            <MapViewNative
              style={{ width: '100%', height: '100%' }}
              provider={PROVIDER_GOOGLE}
              initialRegion={{
                latitude: adminLat,
                longitude: adminLng,
                latitudeDelta: 0.05,
                longitudeDelta: 0.05,
              }}
            >
              {/* Admin Marker (Red) */}
              <Marker coordinate={{ latitude: adminLat, longitude: adminLng }} title="Admin HQ" pinColor="red" />

              {/* Donors (Green) */}
              {shouldShowDonors &&
                donors.map((d) => (
                  <Marker
                    key={`donor-${d.id}`}
                    coordinate={{ latitude: d.latitude || d.lat, longitude: d.longitude || d.lng }}
                    title={d.businessName || d.name}
                    pinColor="green"
                    onPress={() => onMarkerPress && onMarkerPress({ type: 'donor', data: d })}
                  />
                ))}

              {/* NGOs (Blue) */}
              {shouldShowNgos &&
                ngos.map((n) => (
                  <Marker
                    key={`ngo-${n.id}`}
                    coordinate={{ latitude: n.latitude || n.lat, longitude: n.longitude || n.lng }}
                    title={n.ngoName || n.name}
                    pinColor="blue"
                    onPress={() => onMarkerPress && onMarkerPress({ type: 'ngo', data: n })}
                  />
                ))}

              {/* Volunteers (Orange / Purple) */}
              {shouldShowVolunteers &&
                volunteers.map((v) => {
                  const isAvailable = v.isAvailable;
                  const vLat = v.currentLocation?.latitude || v.lat || adminLat + 0.005;
                  const vLng = v.currentLocation?.longitude || v.lng || adminLng + 0.005;
                  return (
                    <Marker
                      key={`vol-${v.id}`}
                      coordinate={{ latitude: vLat, longitude: vLng }}
                      title={v.name}
                      description={isAvailable ? 'Available Volunteer' : 'Active Delivery Mission'}
                      pinColor={isAvailable ? 'orange' : 'purple'}
                      onPress={() => onMarkerPress && onMarkerPress({ type: 'volunteer', data: v })}
                    />
                  );
                })}
            </MapViewNative>
          );
        })()
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  legendBar: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 10,
  },
  legendTitle: {
    fontSize: 12,
    fontWeight: '700',
  },
  legendItems: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  legendPair: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 10,
    fontWeight: '600',
  },
});
