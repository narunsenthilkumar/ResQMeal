import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { useTheme } from '../../context/ThemeContext';
import { Download, Share2 } from 'lucide-react-native';

export const DonationAnalyticsScreen = ({ navigation }: any) => {
  const { colors } = useTheme();
  const [reportExported, setReportExported] = useState(false);

  const handleExport = () => {
    setReportExported(true);
    setTimeout(() => setReportExported(false), 2500);
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Card variant="glass">
        <Badge label="ANALYTICS ENGINE" type="ai" />
        <Text style={[styles.title, { color: colors.onSurface }]}>Waste Reduction Analytics</Text>
        <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>System-wide metrics, carbon offsets & redistribution throughput</Text>
      </Card>

      <Card variant="container" style={{ marginTop: 12 }}>
        <Text style={[styles.cardHeader, { color: colors.onSurface }]}>Monthly Redistribution Volume (Tons)</Text>
        <View style={styles.chartBarRow}>
          <View style={styles.chartBarCol}>
            <View style={[styles.chartBar, { height: 60, backgroundColor: colors.surfaceContainerHighest }]} />
            <Text style={[styles.chartLabel, { color: colors.onSurfaceVariant }]}>May</Text>
          </View>
          <View style={styles.chartBarCol}>
            <View style={[styles.chartBar, { height: 90, backgroundColor: colors.surfaceContainerHighest }]} />
            <Text style={[styles.chartLabel, { color: colors.onSurfaceVariant }]}>Jun</Text>
          </View>
          <View style={styles.chartBarCol}>
            <View style={[styles.chartBar, { height: 130, backgroundColor: colors.surfaceContainerHighest }]} />
            <Text style={[styles.chartLabel, { color: colors.onSurfaceVariant }]}>Jul</Text>
          </View>
          <View style={styles.chartBarCol}>
            <View style={[styles.chartBar, { height: 160, backgroundColor: colors.primary }]} />
            <Text style={[styles.chartLabel, { color: colors.onSurfaceVariant }]}>Aug</Text>
          </View>
        </View>

        <View style={styles.metricRow}>
          <View style={[styles.metricCell, { backgroundColor: colors.surfaceContainerLow }]}>
            <Text style={[styles.metricVal, { color: colors.onSurface }]}>14.2 Tons</Text>
            <Text style={[styles.metricLbl, { color: colors.onSurfaceVariant }]}>Total Food Saved</Text>
          </View>
          <View style={[styles.metricCell, { backgroundColor: colors.surfaceContainerLow }]}>
            <Text style={[styles.metricVal, { color: colors.onSurface }]}>35,500</Text>
            <Text style={[styles.metricLbl, { color: colors.onSurfaceVariant }]}>Meals Served</Text>
          </View>
        </View>

        <View style={styles.btnRow}>
          <Button
            title={reportExported ? 'CSV Exported! ✓' : 'Export Full Audit Report'}
            variant="primary"
            icon={<Download size={14} color={colors.onPrimary} />}
            onPress={handleExport}
            style={{ flex: 1 }}
          />
          <Button
            title="Share"
            variant="outline"
            icon={<Share2 size={14} color={colors.onSurface} />}
            onPress={handleExport}
            style={{ width: 100 }}
          />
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
  cardHeader: { fontSize: 16, fontWeight: '700', marginBottom: 12 },
  chartBarRow: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'flex-end', height: 180, marginVertical: 12 },
  chartBarCol: { alignItems: 'center' },
  chartBar: { width: 32, borderRadius: 6 },
  chartLabel: { fontSize: 11, marginTop: 6 },
  metricRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  metricCell: { flex: 1, padding: 12, borderRadius: 8, marginHorizontal: 4, alignItems: 'center' },
  metricVal: { fontSize: 18, fontWeight: '800' },
  metricLbl: { fontSize: 11, marginTop: 2 },
  btnRow: { flexDirection: 'row', gap: 10, marginTop: 16 },
});
