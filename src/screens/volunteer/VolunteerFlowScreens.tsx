import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { useTheme } from '../../context/ThemeContext';
import { SPACING } from '../../theme/theme';

export const MissionHistoryScreen = ({ navigation }: any) => {
  const { colors } = useTheme();

  const MISSIONS = [
    { id: 'm1', title: '45 kg Bakery Surplus', donor: 'Metro Fresh Market', date: 'Aug 5, 2026', status: 'Completed', co2: '85 kg CO2' },
    { id: 'm2', title: '120 Portions Catering Meals', donor: 'Grand Hyatt Hotel', date: 'Aug 4, 2026', status: 'Completed', co2: '210 kg CO2' },
    { id: 'm3', title: '30 kg Fresh Produce & Fruit', donor: 'Organic Valley Supermarket', date: 'Aug 2, 2026', status: 'Completed', co2: '60 kg CO2' },
  ];

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Card variant="glass">
        <Badge label="RESCUE LOGBOOK" type="info" />
        <Text style={[styles.title, { color: colors.onSurface }]}>Completed Rescue Missions</Text>
        <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>Verified history of delivered food batches</Text>
      </Card>

      {MISSIONS.map((m, index) => (
        <Card key={`${m.id}-${index}`} variant="container" style={{ marginTop: SPACING.sm }}>
          <View style={styles.rowBetween}>
            <Badge label={m.status.toUpperCase()} type="success" />
            <Text style={[styles.dateText, { color: colors.onSurfaceVariant }]}>{m.date}</Text>
          </View>
          <Text style={[styles.itemTitle, { color: colors.onSurface }]}>{m.title}</Text>
          <Text style={[styles.itemSub, { color: colors.onSurfaceVariant }]}>Origin: {m.donor} • Impact: {m.co2}</Text>
        </Card>
      ))}
    </ScrollView>
  );
};

export const RouteOptimizerScreen = ({ navigation }: any) => {
  const { colors } = useTheme();

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Card variant="glass">
        <Badge label="AI DISPATCH ENGINE" type="ai" />
        <Text style={[styles.title, { color: colors.onSurface }]}>Route Optimization</Text>
        <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>Gemini AI calculates shortest path between multi-stop pickups</Text>
      </Card>

      <Card variant="container" style={{ marginTop: SPACING.md }}>
        <Text style={[styles.sectionHeader, { color: colors.onSurface }]}>Optimized Waypoints (3 Stops)</Text>
        <Text style={[styles.meta, { color: colors.onSurfaceVariant }]}>1. Pickup @ Metro Fresh Market (0.8 km)</Text>
        <Text style={[styles.meta, { color: colors.onSurfaceVariant }]}>2. Pickup @ Downtown Bakery (1.2 km)</Text>
        <Text style={[styles.meta, { color: colors.onSurfaceVariant }]}>3. Dropoff @ Hope Shelter Express (2.4 km)</Text>

        <Button
          title="Accept Multi-Stop Route"
          variant="primary"
          onPress={() => navigation.navigate('NavigationScreen')}
          style={{ marginTop: SPACING.md }}
        />
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: SPACING.md, paddingTop: SPACING.xl },
  title: { fontSize: 24, fontWeight: '700', marginTop: SPACING.xs },
  subtitle: { fontSize: 13, marginTop: 4 },
  sectionHeader: { fontSize: 16, fontWeight: '700' },
  meta: { fontSize: 14, marginTop: SPACING.xs },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  dateText: { fontSize: 11 },
  itemTitle: { fontSize: 16, fontWeight: '700', marginTop: 4 },
  itemSub: { fontSize: 12, marginTop: 2 },
});
