import React, {
  useState,
  useRef,
  useImperativeHandle,
  forwardRef,
  memo,
} from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { LocationCoordinates } from '../../types/location';
import { RouteInfo, RouteMapRef } from '../../types/routing';
import { useTheme } from '../../context/ThemeContext';

const GOOGLE_MAPS_API_KEY =
  process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || 'AIzaSyDb3ppNayHKYJWZFMZ7OD6Qh3dT_i-bNT4';

interface RouteMapProps {
  origin: LocationCoordinates;
  destination: LocationCoordinates;
  volunteerLocation?: LocationCoordinates | null;
  routeInfo?: RouteInfo | null;
  style?: any;
}

const RouteMapComponent = forwardRef<RouteMapRef, RouteMapProps>(
  ({ origin, destination, volunteerLocation, routeInfo, style }, ref) => {
    const { colors } = useTheme();
    const [activeRoute, setActiveRoute] = useState<RouteInfo | null>(routeInfo || null);
    const [volunteerPos, setVolunteerPos] = useState<LocationCoordinates | null>(
      volunteerLocation || null
    );

    const nativeMapRef = useRef<any>(null);
    const webMapRef = useRef<any>(null);

    useImperativeHandle(ref, () => ({
      drawRoute: (newRoute: RouteInfo) => {
        setActiveRoute(newRoute);
      },
      clearRoute: () => {
        setActiveRoute(null);
      },
      focusRoute: () => {
        if (!activeRoute || activeRoute.decodedPolyline.length === 0) return;
        const win = typeof window !== 'undefined' ? (window as any) : null;
        if (Platform.OS === 'web' && webMapRef.current && win?.google?.maps) {
          const bounds = new win.google.maps.LatLngBounds();
          activeRoute.decodedPolyline.forEach((p) =>
            bounds.extend({ lat: p.latitude, lng: p.longitude })
          );
          webMapRef.current.fitBounds(bounds);
        } else if (nativeMapRef.current?.fitToCoordinates) {
          nativeMapRef.current.fitToCoordinates(activeRoute.decodedPolyline, {
            edgePadding: { top: 40, right: 40, bottom: 40, left: 40 },
            animated: true,
          });
        }
      },
      updateVolunteerMarker: (coords: LocationCoordinates) => {
        setVolunteerPos(coords);
      },
    }));

    const pathCoords = activeRoute?.decodedPolyline || [origin, destination];

    if (Platform.OS === 'web') {
      try {
        const { GoogleMap, LoadScript, MarkerF, PolylineF } = require('@react-google-maps/api');
        const webPath = pathCoords.map((p) => ({ lat: p.latitude, lng: p.longitude }));

        return (
          <View style={[styles.container, style]}>
            <LoadScript googleMapsApiKey={GOOGLE_MAPS_API_KEY}>
              <GoogleMap
                mapContainerStyle={{ width: '100%', height: '100%', borderRadius: 16 }}
                center={{ lat: origin.latitude, lng: origin.longitude }}
                zoom={13}
                onLoad={(map: any) => (webMapRef.current = map)}
                options={{ disableDefaultUI: true }}
              >
                {/* Origin Marker */}
                <MarkerF
                  position={{ lat: origin.latitude, lng: origin.longitude }}
                  title="Pickup Origin"
                  icon={{ url: 'http://maps.google.com/mapfiles/ms/icons/green-dot.png' }}
                />

                {/* Destination Marker */}
                <MarkerF
                  position={{ lat: destination.latitude, lng: destination.longitude }}
                  title="Dropoff Destination"
                  icon={{ url: 'http://maps.google.com/mapfiles/ms/icons/blue-dot.png' }}
                />

                {/* Volunteer Driver Marker */}
                {volunteerPos && (
                  <MarkerF
                    position={{ lat: volunteerPos.latitude, lng: volunteerPos.longitude }}
                    title="Volunteer Rescue Vehicle"
                    icon={{ url: 'http://maps.google.com/mapfiles/ms/icons/red-dot.png' }}
                  />
                )}

                {/* Google Route Polyline */}
                {webPath.length > 0 && (
                  <PolylineF
                    path={webPath}
                    options={{
                      strokeColor: colors.primary,
                      strokeOpacity: 0.85,
                      strokeWeight: 5,
                    }}
                  />
                )}
              </GoogleMap>
            </LoadScript>
          </View>
        );
      } catch (e) {
        return (
          <View style={[styles.container, style, { justifyContent: 'center', alignItems: 'center' }]}>
            <Text style={{ color: colors.onSurface }}>Loading Web Map...</Text>
          </View>
        );
      }
    }

    // Native iOS / Android rendering using react-native-maps
    // NOTE: PROVIDER_GOOGLE requires a native build — omit for Expo Go compatibility.
    const MapViewNative = require('react-native-maps').default;
    const { Marker, Polyline, PROVIDER_GOOGLE } = require('react-native-maps');

    return (
      <View style={[styles.container, style]}>
        <MapViewNative
          ref={nativeMapRef}
          style={styles.map}
          provider={PROVIDER_GOOGLE}
          initialRegion={{
            latitude: (origin.latitude + destination.latitude) / 2,
            longitude: (origin.longitude + destination.longitude) / 2,
            latitudeDelta: Math.abs(origin.latitude - destination.latitude) * 1.5 || 0.05,
            longitudeDelta: Math.abs(origin.longitude - destination.longitude) * 1.5 || 0.05,
          }}
        >
          {/* Origin Marker */}
          <Marker
            coordinate={{ latitude: origin.latitude, longitude: origin.longitude }}
            title="Pickup Origin"
            pinColor="green"
          />

          {/* Destination Marker */}
          <Marker
            coordinate={{ latitude: destination.latitude, longitude: destination.longitude }}
            title="Dropoff Destination"
            pinColor="blue"
          />

          {/* Volunteer Driver Marker */}
          {volunteerPos && (
            <Marker
              coordinate={{ latitude: volunteerPos.latitude, longitude: volunteerPos.longitude }}
              title="Volunteer Driver"
              pinColor="red"
            />
          )}

          {/* Route Polyline */}
          <Polyline
            coordinates={pathCoords}
            strokeColor={colors.primary}
            strokeWidth={5}
          />
        </MapViewNative>
      </View>
    );
  }
);

export const RouteMap = memo(RouteMapComponent);

const styles = StyleSheet.create({
  container: { height: 280, width: '100%', borderRadius: 16, overflow: 'hidden' },
  map: { width: '100%', height: '100%' },
});
