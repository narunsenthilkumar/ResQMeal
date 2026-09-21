import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { useTheme } from '../../context/ThemeContext';
import { useDonations } from '../../context/DonationContext';
import { useAuth } from '../../context/AuthContext';

export const AvailablePickupsScreen = ({ navigation }: any) => {
  const { colors } = useTheme();
  const { donations, assignVolunteer } = useDonations();
  const { user } = useAuth();
  const [rejectedIds, setRejectedIds] = useState<string[]>([]);

  const openMissions = donations.filter(
    (d) => (d.status === 'claimed' || d.status === 'available') && !rejectedIds.includes(d.id)
  );

  const handleAcceptMission = async (batchId: string) => {
    await assignVolunteer(batchId, user?.id || 'vol-303', user?.name || 'Alex Mercer', user?.phone || '+1 (555) 492-1029');
    navigation.navigate('PickupDetails', { donationId: batchId });
  };

  const handleRejectMission = (batchId: string) => {
    setRejectedIds((prev) => [...prev, batchId]);
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Card variant="glass">
        <Badge label="RESCUE MISSIONS" type="warning" />
        <Text style={[styles.title, { color: colors.onSurface }]}>Available Pickups</Text>
        <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>Open food rescue dispatches near your current area</Text>
      </Card>

      {openMissions.length === 0 ? (
        <Card variant="container" style={{ padding: 24, alignItems: 'center', marginTop: 12 }}>
          <Text style={{ fontSize: 32 }}>🚚</Text>
          <Text style={{ color: colors.onSurface, fontWeight: '700', fontSize: 16, marginTop: 8 }}>All Missions Handled</Text>
          <Text style={{ color: colors.onSurfaceVariant, fontSize: 12, marginTop: 4 }}>Check back soon for new surplus listings.</Text>
        </Card>
      ) : (
        openMissions.map((item, idx) => (
          <Card key={`${item.id}-${idx}`} variant="container" style={{ marginTop: 8 }}>
            <View style={styles.rowBetween}>
              <Badge label={item.id.toUpperCase()} type="info" />
              <Text style={[styles.distanceText, { color: colors.primary }]}>1.2 km away</Text>
            </View>
            <Text style={[styles.cardTitle, { color: colors.onSurface }]}>{item.title}</Text>
            <Text style={[styles.cardMeta, { color: colors.onSurfaceVariant }]}>Donor: {item.donorName} • {item.donorAddress}</Text>
            <Text style={[styles.cardMeta, { color: colors.onSurfaceVariant }]}>Destination: {item.claimedByNgoName || 'Pending NGO'}</Text>
            <Text style={[styles.cardMeta, { color: colors.onSurfaceVariant }]}>Volume: {item.totalKg} kg ({item.totalServings} Servings)</Text>

            <View style={styles.btnRow}>
              <Button
                title="Reject"
                variant="danger"
                size="sm"
                onPress={() => handleRejectMission(item.id)}
                style={{ flex: 1 }}
              />
              <Button
                title="Accept Mission"
                variant="primary"
                size="sm"
                onPress={() => handleAcceptMission(item.id)}
                style={{ flex: 2 }}
              />
            </View>
          </Card>
        ))
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingTop: 20 },
  title: { fontSize: 24, fontWeight: '800', marginTop: 4 },
  subtitle: { fontSize: 13, marginTop: 4 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  distanceText: { fontSize: 12, fontWeight: '600' },
  cardTitle: { fontSize: 16, fontWeight: '700', marginTop: 6 },
  cardMeta: { fontSize: 12, marginTop: 2 },
  btnRow: { flexDirection: 'row', gap: 10, marginTop: 12 },
});
