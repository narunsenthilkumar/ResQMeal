import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { useTheme } from '../../context/ThemeContext';
import { useDonations } from '../../context/DonationContext';

const VOLUNTEERS = [
  { id: 'vol-303', name: 'Alex Mercer', vehicle: 'Motorcycle 🏍️', distance: '0.8 km away', phone: '+1 (555) 492-1029', rating: '4.9 ★' },
  { id: 'vol-304', name: 'Sarah Chen', vehicle: 'Electric Van 🚐', distance: '1.4 km away', phone: '+1 (555) 391-0021', rating: '5.0 ★' },
  { id: 'vol-305', name: 'David Miller', vehicle: 'Bicycle 🚲', distance: '2.1 km away', phone: '+1 (555) 881-2290', rating: '4.8 ★' },
];

export const AssignVolunteerScreen = ({ route, navigation }: any) => {
  const { colors } = useTheme();
  const { assignVolunteer } = useDonations();
  const donationId = route?.params?.donationId || 'batch-8491';

  const handleAssign = async (vId: string, vName: string, vPhone: string) => {
    await assignVolunteer(donationId, vId, vName, vPhone);
    navigation.navigate('NGOTabs');
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Card variant="glass">
        <Badge label="DISPATCH MANAGEMENT" type="info" />
        <Text style={[styles.title, { color: colors.onSurface }]}>Assign Volunteer Driver</Text>
        <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>Select nearby available volunteer for Batch #{donationId.toUpperCase()}</Text>
      </Card>

      {VOLUNTEERS.map((v, index) => (
        <Card key={`${v.id}-${index}`} variant="container" style={{ marginTop: 8 }}>
          <View style={styles.rowBetween}>
            <Text style={[styles.vName, { color: colors.onSurface }]}>{v.name}</Text>
            <Badge label={v.rating} type="success" />
          </View>
          <Text style={[styles.vMeta, { color: colors.onSurfaceVariant }]}>{v.vehicle} • {v.distance}</Text>

          <Button
            title={`Assign ${v.name.split(' ')[0]} to Pickup`}
            variant="primary"
            onPress={() => handleAssign(v.id, v.name, v.phone)}
            style={{ marginTop: 12 }}
          />
        </Card>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingTop: 20 },
  title: { fontSize: 24, fontWeight: '800', marginTop: 4 },
  subtitle: { fontSize: 13, marginTop: 4 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  vName: { fontSize: 16, fontWeight: '700' },
  vMeta: { fontSize: 13, marginTop: 2 },
});
