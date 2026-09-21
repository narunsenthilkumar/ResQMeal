import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Image } from 'react-native';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { AIFreshnessMeter } from '../../components/common/AIFreshnessMeter';
import { useTheme } from '../../context/ThemeContext';
import { useDonations } from '../../context/DonationContext';
import { SPACING } from '../../theme/theme';
import { ImageOff } from 'lucide-react-native';

export const DonationDetailsScreen = ({ route, navigation }: any) => {
  const { colors } = useTheme();
  const { donations } = useDonations();
  const donationId = route?.params?.donationId || 'batch-8491';
  const batch = donations.find((d) => d.id === donationId) || donations[0];

  const [imageError, setImageError] = useState(false);

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Card variant="glass">
        <View style={styles.rowBetween}>
          <Badge label={batch.id.toUpperCase()} type="info" />
          <Badge label={batch.status.replace('_', ' ').toUpperCase()} type="success" />
        </View>

        {/* Food Image Banner */}
        <View style={[styles.imageContainer, { backgroundColor: colors.surfaceContainerLow, borderColor: colors.outlineVariant }]}>
          {batch.imageUrl && !imageError ? (
            <Image
              source={{ uri: batch.imageUrl }}
              style={styles.foodImage}
              resizeMode="cover"
              onError={() => setImageError(true)}
            />
          ) : (
            <View style={styles.fallbackBox}>
              <ImageOff size={32} color={colors.onSurfaceVariant} />
              <Text style={[styles.fallbackText, { color: colors.onSurfaceVariant }]}>No photo available</Text>
            </View>
          )}
        </View>

        <Text style={[styles.title, { color: colors.onSurface }]}>{batch.foodName || batch.title}</Text>
        <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>Donor: {batch.donorName}</Text>
        {batch.description ? (
          <Text style={[styles.description, { color: colors.onSurfaceVariant }]}>{batch.description}</Text>
        ) : null}
      </Card>

      {batch.aiAnalysis && (
        <AIFreshnessMeter score={batch.aiAnalysis.freshnessScore} grade={batch.aiAnalysis.freshnessGrade} />
      )}

      <Card variant="container">
        <Text style={[styles.sectionHeader, { color: colors.onSurface }]}>Rescue Batch Details</Text>
        <Text style={[styles.metaLine, { color: colors.onSurfaceVariant }]}>🍱 Category: {batch.category || batch.items[0]?.category || 'Prepared Food'}</Text>
        <Text style={[styles.metaLine, { color: colors.onSurfaceVariant }]}>📍 Pickup Location: {batch.pickupAddress || batch.donorAddress}</Text>
        <Text style={[styles.metaLine, { color: colors.onSurfaceVariant }]}>⚖️ Quantity: {batch.totalKg} kg ({batch.totalServings} Servings)</Text>
        <Text style={[styles.metaLine, { color: colors.onSurfaceVariant }]}>⏰ Expiry Window: {batch.expiryTime || `${batch.items[0]?.expiryWindowHours || 8} Hours`}</Text>
        <Text style={[styles.metaLine, { color: colors.onSurfaceVariant }]}>🌱 Environmental Impact: {batch.co2SavedKg} kg CO2 Avoided</Text>
        <Text style={[styles.metaLine, { color: colors.onSurfaceVariant }]}>📞 Donor Contact: {batch.donorPhone}</Text>

        {batch.claimedByNgoName && (
          <View style={[styles.ngoBox, { backgroundColor: colors.surfaceContainerLow }]}>
            <Text style={[styles.ngoTitle, { color: colors.primary }]}>Claimed NGO Destination</Text>
            <Text style={[styles.ngoName, { color: colors.onSurface }]}>{batch.claimedByNgoName}</Text>
            <Text style={[styles.ngoAddress, { color: colors.onSurfaceVariant }]}>{batch.ngoAddress}</Text>
          </View>
        )}

        <Button
          title="Track Dispatch Progress"
          variant="primary"
          onPress={() => navigation.navigate('DonationTracking')}
          style={{ marginTop: SPACING.md }}
        />
        <Button
          title="View Tax Receipt Certificate"
          variant="outline"
          onPress={() => navigation.navigate('Certificates')}
          style={{ marginTop: SPACING.xs }}
        />
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: SPACING.md, paddingTop: SPACING.xl },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  imageContainer: {
    height: 180,
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
    marginTop: SPACING.sm,
    marginBottom: SPACING.xs,
  },
  foodImage: { width: '100%', height: '100%' },
  fallbackBox: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  fallbackText: { fontSize: 13, fontWeight: '600', marginTop: 6 },
  title: { fontSize: 24, fontWeight: '800', marginTop: SPACING.xs },
  subtitle: { fontSize: 13, marginTop: 4 },
  description: { fontSize: 13, marginTop: 6, fontStyle: 'italic' },
  sectionHeader: { fontSize: 16, fontWeight: '700', marginBottom: 8 },
  metaLine: { fontSize: 13, marginVertical: 4 },
  ngoBox: { marginTop: SPACING.md, padding: SPACING.sm, borderRadius: 8 },
  ngoTitle: { fontSize: 11, fontWeight: '700' },
  ngoName: { fontSize: 14, fontWeight: '700', marginTop: 2 },
  ngoAddress: { fontSize: 12, marginTop: 2 },
});
