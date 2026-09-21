import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { useTheme } from '../../context/ThemeContext';
import { Download } from 'lucide-react-native';

export const CertificatesScreen = ({ navigation }: any) => {
  const { colors } = useTheme();
  const [downloaded, setDownloaded] = useState(false);

  const handleDownload = () => {
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2500);
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Card variant="glass">
        <Badge label="TAX EXEMPT RECEIPTS" type="success" />
        <Text style={[styles.title, { color: colors.onSurface }]}>Food Rescue Certificates</Text>
        <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>Verified tax reduction audit certificates issued by FoodLink AI</Text>
      </Card>

      <Card variant="container" style={{ ...styles.certCard, borderColor: colors.primaryFixed }}>
        <View style={styles.rowBetween}>
          <Text style={[styles.certCode, { color: colors.primary }]}>CERT-2026-8819</Text>
          <Badge label="AUDITED 80G" type="success" />
        </View>
        <Text style={[styles.donorTitle, { color: colors.onSurface }]}>Metro Fresh Market</Text>
        <Text style={[styles.certSub, { color: colors.onSurfaceVariant }]}>Issued on August 5, 2026</Text>

        <View style={[styles.divider, { backgroundColor: colors.outlineVariant }]} />

        <Text style={[styles.detailLine, { color: colors.onSurface }]}>⚖️ Total Surplus Volume: 45.0 Kg</Text>
        <Text style={[styles.detailLine, { color: colors.onSurface }]}>🍲 Beneficiaries Served: 110 Prepared Meals</Text>
        <Text style={[styles.detailLine, { color: colors.onSurface }]}>🌱 Carbon Offset Credit: 85.5 kg CO2</Text>
        <Text style={[styles.detailLine, { color: colors.onSurface }]}>💵 Estimated Tax Exemption: $180.00 USD</Text>

        <Button
          title={downloaded ? 'PDF Certificate Downloaded! ✓' : 'Download PDF Receipt'}
          variant="primary"
          icon={<Download size={14} color={colors.onPrimary} />}
          onPress={handleDownload}
          style={{ marginTop: 16 }}
        />
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingTop: 20 },
  title: { fontSize: 24, fontWeight: '800', marginTop: 4 },
  subtitle: { fontSize: 13, marginTop: 4 },
  certCard: { marginTop: 16, borderWidth: 1 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  certCode: { fontSize: 12, fontWeight: '800' },
  donorTitle: { fontSize: 18, fontWeight: '800', marginTop: 4 },
  certSub: { fontSize: 12, marginTop: 2 },
  divider: { height: 1, marginVertical: 12 },
  detailLine: { fontSize: 13, marginVertical: 3 },
});
