import React, { useEffect, memo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { Phone, ShieldCheck, Truck, Navigation, CheckCircle2 } from 'lucide-react-native';
import { AssignmentStatus, VolunteerAssignment } from '../../types/routing';

interface TrackingInfoCardProps {
  assignment: VolunteerAssignment;
  onStatusChanged?: (status: AssignmentStatus) => void;
  onCallDriver?: () => void;
  onActionPress?: () => void;
  actionButtonTitle?: string;
  style?: any;
}

export const TrackingInfoCardComponent: React.FC<TrackingInfoCardProps> = ({
  assignment,
  onStatusChanged,
  onCallDriver,
  onActionPress,
  actionButtonTitle,
  style,
}) => {
  const { colors } = useTheme();

  useEffect(() => {
    if (onStatusChanged) {
      onStatusChanged(assignment.status);
    }
  }, [assignment.status, onStatusChanged]);

  const getProgressPercentage = (status: AssignmentStatus) => {
    switch (status) {
      case 'Volunteer Assigned':
        return 20;
      case 'Volunteer En Route':
        return 40;
      case 'Arrived at Donor':
        return 55;
      case 'Food Picked Up':
        return 70;
      case 'En Route to NGO':
        return 85;
      case 'Arrived at NGO':
      case 'Delivered':
      case 'Completed':
        return 100;
      default:
        return 10;
    }
  };

  const progressPercent = getProgressPercentage(assignment.status);

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.surfaceContainer, borderColor: colors.outlineVariant },
        style,
      ]}
    >
      {/* Status Badge & Vehicle Tag */}
      <View style={styles.topRow}>
        <Badge label={assignment.status.toUpperCase()} type="info" />
        <View style={[styles.vehicleChip, { backgroundColor: colors.surfaceContainerHigh }]}>
          <Truck size={12} color={colors.primary} />
          <Text style={[styles.vehicleText, { color: colors.onSurface }]}>
            {assignment.vehicle.toUpperCase()}
          </Text>
        </View>
      </View>

      {/* Driver Info Profile */}
      <View style={styles.driverRow}>
        <View style={[styles.avatarBox, { backgroundColor: colors.primaryContainer }]}>
          <Text style={{ fontSize: 22 }}>👨‍✈️</Text>
        </View>

        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={[styles.driverName, { color: colors.onSurface }]}>
            {assignment.volunteerName}
          </Text>
          <Text style={[styles.driverRole, { color: colors.onSurfaceVariant }]}>
            Verified Rescue Driver • ⭐ 4.9 (124 Deliveries)
          </Text>
        </View>

        {onCallDriver && (
          <TouchableOpacity
            style={[styles.callBtn, { backgroundColor: colors.primary }]}
            onPress={onCallDriver}
          >
            <Phone size={16} color={colors.onPrimary} />
          </TouchableOpacity>
        )}
      </View>

      {/* Step Progress Track */}
      <View style={{ marginVertical: 12 }}>
        <View style={styles.progressHeader}>
          <Text style={[styles.progressLabel, { color: colors.onSurfaceVariant }]}>
            Live Route Progress
          </Text>
          <Text style={[styles.progressVal, { color: colors.primary }]}>{progressPercent}%</Text>
        </View>
        <View style={[styles.trackBg, { backgroundColor: colors.surfaceContainerHighest }]}>
          <View
            style={[
              styles.trackFill,
              { width: `${progressPercent}%`, backgroundColor: colors.primary },
            ]}
          />
        </View>
      </View>

      {/* Action Button */}
      {actionButtonTitle && onActionPress && (
        <Button
          title={actionButtonTitle}
          variant="primary"
          icon={<CheckCircle2 size={16} color={colors.onPrimary} />}
          onPress={onActionPress}
          style={{ marginTop: 4 }}
        />
      )}
    </View>
  );
};

export const TrackingInfoCard = memo(TrackingInfoCardComponent);

const styles = StyleSheet.create({
  card: { padding: 16, borderRadius: 20, borderWidth: 1, elevation: 4 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  vehicleChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  vehicleText: { fontSize: 10, fontWeight: '800' },
  driverRow: { flexDirection: 'row', alignItems: 'center', marginTop: 12 },
  avatarBox: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  driverName: { fontSize: 16, fontWeight: '800' },
  driverRole: { fontSize: 11, marginTop: 2 },
  callBtn: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  progressLabel: { fontSize: 11, fontWeight: '700' },
  progressVal: { fontSize: 11, fontWeight: '800' },
  trackBg: { height: 6, borderRadius: 3, overflow: 'hidden' },
  trackFill: { height: '100%', borderRadius: 3 },
});
