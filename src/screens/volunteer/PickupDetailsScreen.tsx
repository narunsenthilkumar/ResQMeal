import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { useTheme } from '../../context/ThemeContext';
import { SPACING } from '../../theme/theme';

export const PickupDetailsScreen = ({ route, navigation }: any) => {
  const { colors } = useTheme();
  const donationId = route?.params?.donationId || 'batch-8491';

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Card variant="glass">
        <Badge label="MISSION DIRECTIVE" type="warning" />
        <Text style={[styles.title, { color: colors.onSurface }]}>Pickup Batch Details #{donationId.toUpperCase()}</Text>
        <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>Assigned Rescue Driver Task</Text>
      </Card>

      <Card variant="container" style={{ marginTop: SPACING.md }}>
        <Text style={[styles.sectionHeader, { color: colors.onSurface }]}>Pickup Information</Text>
        <Text style={[styles.textLine, { color: colors.onSurfaceVariant }]}>📍 Origin: Metro Fresh Market (742 Evergreen Terrace)</Text>
        <Text style={[styles.textLine, { color: colors.onSurfaceVariant }]}>🟢 Destination: Hope Shelter Express (1088 Howard Street)</Text>
        <Text style={[styles.textLine, { color: colors.onSurfaceVariant }]}>⚖️ Cargo Weight: 45 kg (Refrigerated Bakery & Dairy)</Text>
        <Text style={[styles.textLine, { color: colors.onSurfaceVariant }]}>⏱ Time Window: Pick up within 25 minutes</Text>

        <Button
          title="Launch Turn-by-Turn GPS Navigation"
          variant="primary"
          onPress={() => navigation.navigate('NavigationScreen', { donationId })}
          style={{ marginTop: SPACING.md }}
        />

        <Button
          title="Scan Donor Handover QR Code"
          variant="ai"
          onPress={() => navigation.navigate('QRScanner', { expectedId: donationId, type: 'pickup' })}
          style={{ marginTop: SPACING.xs }}
        />
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: SPACING.md, paddingTop: SPACING.xl },
  title: { fontSize: 24, fontWeight: '800', marginTop: SPACING.xs },
  subtitle: { fontSize: 13, marginTop: 4 },
  sectionHeader: { fontSize: 16, fontWeight: '700', marginBottom: 8 },
  textLine: { fontSize: 13, marginVertical: 3 },
});
