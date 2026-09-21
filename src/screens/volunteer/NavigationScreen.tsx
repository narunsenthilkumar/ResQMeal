import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { RouteMap } from '../../components/maps/RouteMap';
import { useTheme } from '../../context/ThemeContext';
import { SPACING } from '../../theme/theme';
import { Navigation, MapPin, CheckCircle, Compass, Zap, ShieldCheck } from 'lucide-react-native';

export const NavigationScreen = ({ route, navigation }: any) => {
  const { colors } = useTheme();
  const donationId = route?.params?.donationId || 'batch-8491';
  
  const [navStep, setNavStep] = useState<'to_donor' | 'to_ngo' | 'completed'>('to_donor');
  const [eta, setEta] = useState(8);
  const [distance, setDistance] = useState(1.4);

  // Simulated GPS progression
  useEffect(() => {
    const timer = setInterval(() => {
      setDistance((prev) => (prev > 0.1 ? parseFloat((prev - 0.1).toFixed(1)) : 0));
      setEta((prev) => (prev > 1 ? prev - 1 : 0));
    }, 4000);
    return () => clearInterval(timer);
  }, [navStep]);

  const donorCoords = { latitude: 37.7825, longitude: -122.4124 };
  const ngoCoords = { latitude: 37.7681, longitude: -122.4285 };
  const volunteerCoords = { latitude: 37.7749, longitude: -122.4194 };

  const handleAdvanceStep = () => {
    if (navStep === 'to_donor') {
      setNavStep('to_ngo');
      setDistance(2.8);
      setEta(12);
    } else {
      navigation.navigate('DeliveryConfirmation', { donationId });
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Card variant="glass">
        <Badge
          label={navStep === 'to_donor' ? 'STEP 1: EN ROUTE TO DONOR' : 'STEP 2: EN ROUTE TO NGO'}
          type={navStep === 'to_donor' ? 'warning' : 'info'}
        />
        <Text style={[styles.title, { color: colors.onSurface }]}>
          {navStep === 'to_donor' ? 'Pickup Surplus Food' : 'Deliver Rescue Batch'}
        </Text>
        <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>
          {navStep === 'to_donor'
            ? 'Destination: Metro Fresh Market (742 Evergreen Terrace)'
            : 'Destination: Hope Shelter Express (1088 Howard Street)'}
        </Text>
      </Card>

      {/* Google Polyline Route Visualization */}
      <Card variant="container" style={{ marginTop: SPACING.md, padding: 0, overflow: 'hidden' }}>
        <RouteMap
          origin={navStep === 'to_donor' ? volunteerCoords : donorCoords}
          destination={navStep === 'to_donor' ? donorCoords : ngoCoords}
          volunteerLocation={volunteerCoords}
          style={{ height: 260 }}
        />
      </Card>

      {/* Navigation Analytics & Controls */}
      <Card variant="container" style={{ marginTop: SPACING.md }}>
        <View style={styles.metricRow}>
          <View style={[styles.metricCell, { backgroundColor: colors.surfaceContainerLow }]}>
            <Text style={[styles.metricLabel, { color: colors.onSurfaceVariant }]}>ESTIMATED ETA</Text>
            <Text style={[styles.metricValue, { color: colors.primary }]}>{eta} mins</Text>
          </View>

          <View style={[styles.metricCell, { backgroundColor: colors.surfaceContainerLow }]}>
            <Text style={[styles.metricLabel, { color: colors.onSurfaceVariant }]}>REMAINING DISTANCE</Text>
            <Text style={[styles.metricValue, { color: colors.onSurface }]}>{distance} km</Text>
          </View>
        </View>

        {/* Environmental Impact Telemetry */}
        <View style={[styles.impactBox, { backgroundColor: colors.surfaceContainerLow, borderColor: colors.outlineVariant }]}>
          <Text style={[styles.impactText, { color: colors.onSurface }]}>
            🌱 Impact Telemetry: <Text style={{ fontWeight: '800', color: colors.primary }}>87.5 kg CO2 Saved</Text> • 0.2L Fuel Efficiency
          </Text>
        </View>

        <Button
          title={navStep === 'to_donor' ? 'I Have Arrived at Pickup Location 📍' : 'Arrived at NGO & Complete Delivery 🎉'}
          variant="primary"
          icon={<CheckCircle size={18} color={colors.onPrimary} />}
          onPress={handleAdvanceStep}
          style={{ marginTop: SPACING.md }}
        />
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: SPACING.md, paddingTop: SPACING.xl },
  title: { fontSize: 22, fontWeight: '800', marginTop: SPACING.xs },
  subtitle: { fontSize: 13, marginTop: 4 },
  metricRow: { flexDirection: 'row', gap: 10, marginTop: 4 },
  metricCell: { flex: 1, padding: SPACING.sm, borderRadius: 10, alignItems: 'center' },
  metricLabel: { fontSize: 11, fontWeight: '700' },
  metricValue: { fontSize: 20, fontWeight: '800', marginTop: 4 },
  impactBox: { padding: 10, borderRadius: 10, borderWidth: 1, marginTop: SPACING.sm },
  impactText: { fontSize: 12 },
});
