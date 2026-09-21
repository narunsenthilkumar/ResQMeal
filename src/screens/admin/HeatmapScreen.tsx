import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { ResQMapView } from '../../components/maps/MapView';
import { useTheme } from '../../context/ThemeContext';
import { Layers, MapPin, RefreshCw } from 'lucide-react-native';

export const HeatmapScreen = ({ navigation }: any) => {
  const { colors } = useTheme();
  const [activeLayer, setActiveLayer] = useState<'surplus' | 'hunger' | 'both'>('both');

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Card variant="glass">
        <Badge label="GEOSPATIAL AI RADAR" type="ai" />
        <Text style={[styles.title, { color: colors.onSurface }]}>Surplus vs Vulnerability Radar</Text>
        <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>
          Live map monitoring active donors, NGO shelters, and real-time volunteer routes
        </Text>
      </Card>

      <Card variant="container" style={styles.mapCard}>
        {/* Layer Selector Chips */}
        <View style={styles.layerRow}>
          <TouchableOpacity
            style={[
              styles.layerChip,
              { backgroundColor: activeLayer === 'both' ? colors.primary : colors.surfaceContainerLow },
            ]}
            onPress={() => setActiveLayer('both')}
          >
            <Text style={{ fontSize: 11, fontWeight: '700', color: activeLayer === 'both' ? colors.onPrimary : colors.onSurface }}>
              Combined Dual View
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.layerChip,
              { backgroundColor: activeLayer === 'surplus' ? colors.secondary : colors.surfaceContainerLow },
            ]}
            onPress={() => setActiveLayer('surplus')}
          >
            <Text style={{ fontSize: 11, fontWeight: '700', color: activeLayer === 'surplus' ? colors.onSecondary : colors.onSurface }}>
              Donor Surplus 🔴
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.layerChip,
              { backgroundColor: activeLayer === 'hunger' ? colors.tertiary : colors.surfaceContainerLow },
            ]}
            onPress={() => setActiveLayer('hunger')}
          >
            <Text style={{ fontSize: 11, fontWeight: '700', color: activeLayer === 'hunger' ? colors.onTertiary : colors.onSurface }}>
              NGO Shelters 🔵
            </Text>
          </TouchableOpacity>
        </View>

        {/* Live ResQMapView displaying Google Maps with live markers */}
        <View style={{ borderRadius: 16, overflow: 'hidden' }}>
          <ResQMapView height={320} showUserLocation={true} />
        </View>

        <View style={styles.rowBetween}>
          <View style={[styles.statBox, { backgroundColor: colors.surfaceContainerLow }]}>
            <Text style={[styles.statVal, { color: colors.onSurface }]}>8 Active Hotspots</Text>
            <Text style={[styles.statLbl, { color: colors.onSurfaceVariant }]}>Surplus Density</Text>
          </View>
          <View style={[styles.statBox, { backgroundColor: colors.surfaceContainerLow }]}>
            <Text style={[styles.statVal, { color: colors.onSurface }]}>98% Match Efficiency</Text>
            <Text style={[styles.statLbl, { color: colors.onSurfaceVariant }]}>Dispatch Rate</Text>
          </View>
        </View>
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingTop: 20 },
  title: { fontSize: 24, fontWeight: '800', marginTop: 4 },
  subtitle: { fontSize: 13, marginTop: 4 },
  mapCard: { marginTop: 12 },
  layerRow: { flexDirection: 'row', gap: 6, marginBottom: 12 },
  layerChip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12, borderWidth: 1, borderColor: 'transparent' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  statBox: { flex: 1, padding: 12, borderRadius: 8, marginHorizontal: 4, alignItems: 'center' },
  statVal: { fontSize: 14, fontWeight: '700' },
  statLbl: { fontSize: 11, marginTop: 2 },
});
