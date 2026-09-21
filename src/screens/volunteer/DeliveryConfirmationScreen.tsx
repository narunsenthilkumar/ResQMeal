import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { ConfettiEffect } from '../../components/common/ConfettiEffect';
import { useTheme } from '../../context/ThemeContext';
import { useDonations } from '../../context/DonationContext';

export const DeliveryConfirmationScreen = ({ route, navigation }: any) => {
  const { colors } = useTheme();
  const { updateDonationStatus } = useDonations();
  const donationId = route?.params?.donationId || 'batch-8491';
  const [completed, setCompleted] = useState(false);

  const handleConfirm = async () => {
    await updateDonationStatus(donationId, 'delivered');
    setCompleted(true);
  };

  return (
    <View style={{ flex: 1 }}>
      <ConfettiEffect visible={completed} />
      <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
        <Card variant="glass">
          <Badge label="DELIVERY HANDOVER" type="success" />
          <Text style={[styles.title, { color: colors.onSurface }]}>Confirm Delivery</Text>
          <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>Recipient NGO: Hope Shelter Express</Text>
        </Card>

        {completed ? (
          <Card variant="container" style={{ alignItems: 'center', paddingVertical: 24, marginTop: 16 }}>
            <Text style={{ fontSize: 54 }}>🎉</Text>
            <Badge label="RESCUE MISSION COMPLETE" type="success" style={{ marginTop: 8 }} />
            <Text style={[styles.completeTitle, { color: colors.onSurface }]}>110 Meals Delivered!</Text>
            <Text style={[styles.completeSub, { color: colors.onSurfaceVariant }]}>
              You earned +150 FoodLink Volunteer Points & 85 kg CO2 Impact score!
            </Text>
            <Button
              title="Return to Volunteer Dashboard"
              variant="primary"
              onPress={() => navigation.navigate('VolunteerTabs')}
              style={{ marginTop: 24, width: '100%' }}
            />
          </Card>
        ) : (
          <Card variant="container" style={{ marginTop: 16 }}>
            <Text style={[styles.sectionHeader, { color: colors.onSurface }]}>Handover Safety Checklist</Text>
            <Text style={[styles.checkLine, { color: colors.primary }]}>✓ Temperature check passed (Chilled &lt; 4°C)</Text>
            <Text style={[styles.checkLine, { color: colors.primary }]}>✓ Recipient shelter representative present</Text>
            <Text style={[styles.checkLine, { color: colors.primary }]}>✓ Thermal container seal verified</Text>

            <Button
              title="Scan Recipient NGO Delivery QR Code"
              variant="outline"
              onPress={() => navigation.navigate('QRScanner', { expectedId: donationId, type: 'delivery' })}
              style={{ marginTop: 16 }}
            />

            <Button
              title="Confirm Complete Handover"
              variant="ai"
              onPress={handleConfirm}
              style={{ marginTop: 8 }}
            />
          </Card>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingTop: 20 },
  title: { fontSize: 24, fontWeight: '800', marginTop: 4 },
  subtitle: { fontSize: 13, marginTop: 4 },
  sectionHeader: { fontSize: 16, fontWeight: '700', marginBottom: 8 },
  checkLine: { fontSize: 13, marginVertical: 4, fontWeight: '600' },
  completeTitle: { fontSize: 22, fontWeight: '900', marginTop: 8 },
  completeSub: { fontSize: 13, textAlign: 'center', marginTop: 6 },
});
