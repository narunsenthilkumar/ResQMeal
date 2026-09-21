import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { TrackingMap } from '../../components/maps/TrackingMap';
import { TrackingInfoCard } from '../../components/maps/TrackingInfoCard';
import { useTheme } from '../../context/ThemeContext';
import { trackingService } from '../../services/tracking/trackingService';
import { volunteerAssignmentService } from '../../services/maps/volunteerAssignmentService';
import { VolunteerAssignment, AssignmentStatus } from '../../types/routing';
import { SPACING } from '../../theme/theme';
import { Phone, CheckCircle, ShieldCheck, Zap } from 'lucide-react-native';

export const DonationTrackingScreen = ({ route, navigation }: any) => {
  const { colors } = useTheme();
  const donationId = route?.params?.donationId || 'batch-8491';
  const assignmentId = `assign-${donationId}`;

  const [assignment, setAssignment] = useState<VolunteerAssignment>({
    id: assignmentId,
    donationId,
    volunteerId: 'vol-alex-88',
    volunteerName: 'Alex Rivera (EcoVan)',
    vehicle: 'van',
    donorAddress: '742 Evergreen Terrace, Downtown',
    ngoAddress: '1088 Howard Street, West Side',
    donorLat: 37.7825,
    donorLng: -122.4124,
    ngoLat: 37.7681,
    ngoLng: -122.4285,
    status: 'Volunteer En Route',
    estimatedArrival: '8 mins (1.4 km)',
    distanceRemainingKm: 1.4,
  });

  useEffect(() => {
    // REAL-TIME: Listen to assignment updates via Firestore onSnapshot
    const unsub = trackingService.listenAssignment(assignmentId, (updated) => {
      setAssignment(updated);
    });

    return () => {
      if (unsub) unsub();
    };
  }, [assignmentId]);

  const handleNextStatusStep = async () => {
    let nextStatus: AssignmentStatus = 'Volunteer En Route';

    switch (assignment.status) {
      case 'Volunteer Assigned':
      case 'Volunteer En Route':
        nextStatus = 'Arrived at Donor';
        break;
      case 'Arrived at Donor':
        nextStatus = 'Food Picked Up';
        break;
      case 'Food Picked Up':
        nextStatus = 'En Route to NGO';
        break;
      case 'En Route to NGO':
        nextStatus = 'Arrived at NGO';
        break;
      case 'Arrived at NGO':
        nextStatus = 'Delivered';
        break;
      case 'Delivered':
        nextStatus = 'Completed';
        break;
      default:
        nextStatus = 'Completed';
        break;
    }

    await trackingService.updateAssignmentStatus(assignmentId, nextStatus);
    setAssignment((prev) => ({ ...prev, status: nextStatus }));

    if (nextStatus === 'Completed') {
      await trackingService.calculateVolunteerEfficiencyScore(assignment.volunteerId);
      Alert.alert('Rescue Mission Completed!', 'Food surplus delivered successfully. Rescue score updated.');
    }
  };

  const donorLocation = { latitude: assignment.donorLat, longitude: assignment.donorLng };
  const ngoLocation = { latitude: assignment.ngoLat, longitude: assignment.ngoLng };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
      <Card variant="glass">
        <Badge label="LIVE REQ MEAL GPS" type="ai" />
        <Text style={[styles.title, { color: colors.onSurface }]}>Real-Time Rescue Tracking</Text>
        <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>
          Live dispatch telemetry for Donation #{donationId}
        </Text>
      </Card>

      {/* Live Map with Interpolated Driver Marker & Polyline Route */}
      <Card variant="container" style={{ marginTop: SPACING.md, padding: 0, overflow: 'hidden' }}>
        <TrackingMap
          assignmentId={assignmentId}
          volunteerId={assignment.volunteerId}
          origin={donorLocation}
          destination={ngoLocation}
          style={{ height: 320 }}
        />
      </Card>

      {/* Tracking Info & Progress Card */}
      <TrackingInfoCard
        assignment={assignment}
        onCallDriver={() => Alert.alert('Contacting Volunteer', `Calling ${assignment.volunteerName}...`)}
        onActionPress={handleNextStatusStep}
        actionButtonTitle={
          assignment.status === 'Arrived at Donor'
            ? 'Confirm Food Picked Up 🍲'
            : assignment.status === 'Food Picked Up' || assignment.status === 'En Route to NGO'
            ? 'Arrived at NGO Shelter 🏛️'
            : assignment.status === 'Arrived at NGO'
            ? 'Complete Handover & Sign Off ✅'
            : 'Advance Rescue Workflow ➔'
        }
        style={{ marginTop: SPACING.md }}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: SPACING.md, paddingTop: SPACING.xl },
  title: { fontSize: 24, fontWeight: '800', marginTop: SPACING.xs },
  subtitle: { fontSize: 13, marginTop: 4 },
});
