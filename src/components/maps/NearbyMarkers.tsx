import React, { useEffect, useState, memo } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, Image } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { useMapSelection } from '../../context/MapSelectionContext';
import { locationService } from '../../services/location/locationService';
import { DonorMarkerItem, NGOMarkerItem } from '../../types/location';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import { X, Store, Building2, Phone, MapPin, Navigation } from 'lucide-react-native';

interface NearbyMarkersProps {
  userLat: number;
  userLng: number;
  radiusKm?: number;
  onSelectEntity?: (entity: DonorMarkerItem | NGOMarkerItem) => void;
}

export const NearbyMarkersComponent: React.FC<NearbyMarkersProps> = ({
  userLat,
  userLng,
  radiusKm = 10,
  onSelectEntity,
}) => {
  const { colors } = useTheme();
  const { setSelectedEntity } = useMapSelection();
  const [donors, setDonors] = useState<DonorMarkerItem[]>([]);
  const [ngos, setNgos] = useState<NGOMarkerItem[]>([]);
  const [activeCardEntity, setActiveCardEntity] = useState<DonorMarkerItem | NGOMarkerItem | null>(null);

  useEffect(() => {
    // REAL-TIME: Subscribe to Firestore nearby Donors & NGOs using onSnapshot()
    const unsubscribe = locationService.subscribeToNearbyEntities(
      userLat,
      userLng,
      radiusKm,
      (data) => {
        setDonors(data.donors);
        setNgos(data.ngos);
      }
    );

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [userLat, userLng, radiusKm]);

  const handleMarkerClick = (entity: DonorMarkerItem | NGOMarkerItem) => {
    setSelectedEntity(entity);
    setActiveCardEntity(entity);
    if (onSelectEntity) {
      onSelectEntity(entity);
    }
  };

  const handleCloseCard = () => {
    setActiveCardEntity(null);
  };

  return (
    <>
      {/* Detail Card Modal when Marker is Tapped */}
      {activeCardEntity && (
        <Modal visible={!!activeCardEntity} transparent animationType="slide" onRequestClose={handleCloseCard}>
          <TouchableOpacity activeOpacity={1} style={styles.overlay} onPress={handleCloseCard}>
            <TouchableOpacity
              activeOpacity={1}
              style={[
                styles.cardContainer,
                { backgroundColor: colors.surfaceContainer, borderColor: colors.outlineVariant },
              ]}
            >
              <View style={styles.cardHeader}>
                <Badge
                  label={activeCardEntity.type === 'donor' ? 'DONOR SURPLUS PICKUP' : 'RELIEF NGO DESTINATION'}
                  type={activeCardEntity.type === 'donor' ? 'success' : 'info'}
                />
                <TouchableOpacity onPress={handleCloseCard}>
                  <X size={20} color={colors.onSurfaceVariant} />
                </TouchableOpacity>
              </View>

              <Text style={[styles.cardTitle, { color: colors.onSurface }]}>
                {activeCardEntity.type === 'donor'
                  ? (activeCardEntity as DonorMarkerItem).businessName
                  : (activeCardEntity as NGOMarkerItem).ngoName}
              </Text>

              <Text style={[styles.cardAddress, { color: colors.onSurfaceVariant }]}>
                📍 {activeCardEntity.address} ({activeCardEntity.distanceKm} km away)
              </Text>

              <View
                style={[
                  styles.detailsBox,
                  { backgroundColor: colors.surfaceContainerLow, borderColor: colors.outlineVariant },
                ]}
              >
                {activeCardEntity.type === 'donor' ? (
                  <>
                    <Text style={[styles.detailLine, { color: colors.onSurface }]}>
                      🍲 Food Item: {(activeCardEntity as DonorMarkerItem).foodType}
                    </Text>
                    <Text style={[styles.detailLine, { color: colors.onSurface }]}>
                      ⚖️ Surplus Quantity: {(activeCardEntity as DonorMarkerItem).quantityKg} kg
                    </Text>
                    <Text style={[styles.detailLine, { color: colors.secondary }]}>
                      ⏰ Expiry Window: {(activeCardEntity as DonorMarkerItem).expiryTime}
                    </Text>
                  </>
                ) : (
                  <>
                    <Text style={[styles.detailLine, { color: colors.onSurface }]}>
                      🏛️ Relief Sector: Homeless Shelter & Food Bank
                    </Text>
                    <Text style={[styles.detailLine, { color: colors.onSurface }]}>
                      🍲 Daily Serving Capacity: {(activeCardEntity as NGOMarkerItem).capacityPerDay} Portions
                    </Text>
                    <Text style={[styles.detailLine, { color: colors.primary }]}>
                      🛡️ Status: Verified Compliance
                    </Text>
                  </>
                )}
              </View>

              <View style={styles.btnRow}>
                <Button
                  title="Close"
                  variant="outline"
                  onPress={handleCloseCard}
                  style={{ flex: 1 }}
                />
                <Button
                  title="Select Entity Destination 🎯"
                  variant="primary"
                  onPress={() => {
                    setSelectedEntity(activeCardEntity);
                    handleCloseCard();
                  }}
                  style={{ flex: 2 }}
                />
              </View>
            </TouchableOpacity>
          </TouchableOpacity>
        </Modal>
      )}
    </>
  );
};

export const NearbyMarkers = memo(NearbyMarkersComponent);

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  cardContainer: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    padding: 20,
    paddingBottom: 32,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { fontSize: 20, fontWeight: '800', marginTop: 10 },
  cardAddress: { fontSize: 13, marginTop: 4 },
  detailsBox: { padding: 14, borderRadius: 12, borderWidth: 1, marginVertical: 14 },
  detailLine: { fontSize: 13, marginVertical: 3, fontWeight: '600' },
  btnRow: { flexDirection: 'row', gap: 10, marginTop: 10 },
});
