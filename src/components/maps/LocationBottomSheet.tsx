import React, { memo } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, ScrollView } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { Button } from '../common/Button';
import { MapPin, Building2, Store, X, CheckCircle, Navigation } from 'lucide-react-native';
import { ReverseGeocodeResult, DonorMarkerItem, NGOMarkerItem } from '../../types/location';

interface LocationBottomSheetProps {
  visible: boolean;
  onClose: () => void;
  onSaveLocation?: (address: ReverseGeocodeResult, lat: number, lng: number) => void;
  addressDetails: ReverseGeocodeResult | null;
  latitude: number;
  longitude: number;
  nearbyDonors?: DonorMarkerItem[];
  nearbyNgos?: NGOMarkerItem[];
  distanceKm?: number;
}

export const LocationBottomSheetComponent: React.FC<LocationBottomSheetProps> = ({
  visible,
  onClose,
  onSaveLocation,
  addressDetails,
  latitude,
  longitude,
  nearbyDonors = [],
  nearbyNgos = [],
  distanceKm = 0,
}) => {
  const { colors } = useTheme();

  if (!visible) return null;

  const walkingMinutes = Math.round((distanceKm || 0.8) * 12);
  const drivingMinutes = Math.round((distanceKm || 0.8) * 3);

  const handleSave = () => {
    if (onSaveLocation && addressDetails) {
      onSaveLocation(addressDetails, latitude, longitude);
    }
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <TouchableOpacity activeOpacity={1} style={styles.overlay} onPress={onClose}>
        <TouchableOpacity
          activeOpacity={1}
          style={[
            styles.container,
            { backgroundColor: colors.surfaceContainer, borderColor: colors.outlineVariant },
          ]}
        >
          <View style={styles.header}>
            <View style={styles.headerTitleRow}>
              <MapPin size={20} color={colors.primary} />
              <Text style={[styles.title, { color: colors.onSurface }]}>Selected Location</Text>
            </View>
            <TouchableOpacity onPress={onClose}>
              <X size={20} color={colors.onSurfaceVariant} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.contentScroll} showsVerticalScrollIndicator={false}>
            {/* Formatted Address */}
            <Text style={[styles.addressText, { color: colors.onSurface }]}>
              {addressDetails?.formattedAddress || `${latitude.toFixed(4)}° N, ${longitude.toFixed(4)}° E`}
            </Text>

            {/* Coordinates Badge Row */}
            <View style={styles.coordsRow}>
              <View style={[styles.coordChip, { backgroundColor: colors.surfaceContainerHigh }]}>
                <Text style={[styles.chipText, { color: colors.onSurfaceVariant }]}>
                  Lat: {latitude.toFixed(5)}
                </Text>
              </View>
              <View style={[styles.coordChip, { backgroundColor: colors.surfaceContainerHigh }]}>
                <Text style={[styles.chipText, { color: colors.onSurfaceVariant }]}>
                  Lng: {longitude.toFixed(5)}
                </Text>
              </View>
            </View>

            {/* Distance Estimates Card */}
            <View
              style={[
                styles.infoCard,
                { backgroundColor: colors.surfaceContainerLow, borderColor: colors.outlineVariant },
              ]}
            >
              <View style={styles.infoRow}>
                <Navigation size={16} color={colors.primary} />
                <Text style={[styles.infoText, { color: colors.onSurface }]}>
                  Distance: <Text style={{ fontWeight: '800' }}>{distanceKm} km</Text>
                </Text>
              </View>
              <Text style={[styles.subInfoText, { color: colors.onSurfaceVariant }]}>
                🚶 Walking ~{walkingMinutes} mins • 🚗 Driving ~{drivingMinutes} mins
              </Text>
            </View>

            {/* Nearby Donors & NGOs Summary */}
            <View style={styles.nearbySummaryRow}>
              <View
                style={[
                  styles.countCard,
                  { backgroundColor: colors.surfaceContainerLow, borderColor: colors.primary },
                ]}
              >
                <Store size={20} color={colors.primary} />
                <Text style={[styles.countValue, { color: colors.primary }]}>
                  {nearbyDonors.length}
                </Text>
                <Text style={[styles.countLabel, { color: colors.onSurfaceVariant }]}>
                  Nearby Donors
                </Text>
              </View>

              <View
                style={[
                  styles.countCard,
                  { backgroundColor: colors.surfaceContainerLow, borderColor: colors.secondary },
                ]}
              >
                <Building2 size={20} color={colors.secondary} />
                <Text style={[styles.countValue, { color: colors.secondary }]}>
                  {nearbyNgos.length}
                </Text>
                <Text style={[styles.countLabel, { color: colors.onSurfaceVariant }]}>
                  Nearby NGOs
                </Text>
              </View>
            </View>

            {/* Buttons Row */}
            <View style={styles.btnRow}>
              <Button
                title="Cancel"
                variant="outline"
                onPress={onClose}
                style={{ flex: 1 }}
              />
              <Button
                title="Save Location 📍"
                variant="primary"
                icon={<CheckCircle size={16} color={colors.onPrimary} />}
                onPress={handleSave}
                style={{ flex: 2 }}
              />
            </View>
          </ScrollView>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
};

export const LocationBottomSheet = memo(LocationBottomSheetComponent);

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  container: {
    maxHeight: '75%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    padding: 20,
    paddingBottom: 32,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { fontSize: 18, fontWeight: '800' },
  contentScroll: { marginTop: 12 },
  addressText: { fontSize: 15, fontWeight: '700', lineHeight: 22 },
  coordsRow: { flexDirection: 'row', gap: 8, marginVertical: 10 },
  coordChip: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  chipText: { fontSize: 11, fontWeight: '600' },
  infoCard: { padding: 12, borderRadius: 10, borderWidth: 1, marginVertical: 6 },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  infoText: { fontSize: 13 },
  subInfoText: { fontSize: 11, marginTop: 4 },
  nearbySummaryRow: { flexDirection: 'row', gap: 10, marginVertical: 10 },
  countCard: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  countValue: { fontSize: 20, fontWeight: '800', marginTop: 4 },
  countLabel: { fontSize: 11, marginTop: 2 },
  btnRow: { flexDirection: 'row', gap: 10, marginTop: 16 },
});
