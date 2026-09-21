import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Platform,
  Linking,
} from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { DonationBatch } from '../../types';
import { firestoreService } from '../../services/firebase/firestoreService';
import { Button } from '../common/Button';

export interface AdminAssignmentControlModalProps {
  visible: boolean;
  onClose: () => void;
  donation: DonationBatch | null;
  onRefresh?: () => void;
}

export const AdminAssignmentControlModal: React.FC<AdminAssignmentControlModalProps> = ({
  visible,
  onClose,
  donation,
  onRefresh,
}) => {
  const { colors } = useTheme();
  const [loadingAction, setLoadingAction] = useState<string | null>(null);

  if (!donation) return null;

  const showConfirm = (title: string, message: string, onConfirm: () => void) => {
    if (Platform.OS === 'web') {
      const confirmed = window.confirm(`${title}\n\n${message}`);
      if (confirmed) onConfirm();
    } else {
      Alert.alert(title, message, [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Confirm', style: 'destructive', onPress: onConfirm },
      ]);
    }
  };

  const handleReassign = () => {
    showConfirm(
      'Reassign Volunteer Driver',
      `Are you sure you want to reassign volunteer driver for Batch #${donation.id}?`,
      async () => {
        setLoadingAction('reassign');
        try {
          await firestoreService.reassignVolunteer(
            donation.id,
            'vol-reassigned-1',
            'Sarah Jenkins (Backup Driver)',
            '+1 (555) 888-9999'
          );
          if (onRefresh) onRefresh();
          onClose();
        } catch (e) {
          console.warn('Reassign error:', e);
        } finally {
          setLoadingAction(null);
        }
      }
    );
  };

  const handleCancelAssignment = () => {
    showConfirm(
      'Cancel Assignment',
      `Are you sure you want to cancel driver assignment for Batch #${donation.id}?`,
      async () => {
        setLoadingAction('cancel');
        try {
          await firestoreService.cancelAssignment(donation.id, 'Cancelled via Admin Operations Center');
          if (onRefresh) onRefresh();
          onClose();
        } catch (e) {
          console.warn('Cancel error:', e);
        } finally {
          setLoadingAction(null);
        }
      }
    );
  };

  const handleForceRecalculate = async () => {
    setLoadingAction('recalculate');
    try {
      await firestoreService.forceRecalculateRoute(donation.id);
      if (Platform.OS === 'web') alert('Route recalculation forced successfully!');
      else Alert.alert('Route Recalculated', 'Forced recalculation of optimal driver navigation route.');
    } finally {
      setLoadingAction(null);
    }
  };

  const handleMarkResolved = () => {
    showConfirm(
      'Mark Delivery Resolved',
      `Are you sure you want to mark delivery Batch #${donation.id} as fully completed and resolved?`,
      async () => {
        setLoadingAction('resolve');
        try {
          await firestoreService.markDeliveryResolved(donation.id, donation.id);
          if (onRefresh) onRefresh();
          onClose();
        } finally {
          setLoadingAction(null);
        }
      }
    );
  };

  const handleContact = (phone?: string, name?: string) => {
    if (phone) {
      Linking.openURL(`tel:${phone}`).catch(() => {
        if (Platform.OS === 'web') alert(`Calling ${name}: ${phone}`);
      });
    } else {
      if (Platform.OS === 'web') alert(`No phone number on file for ${name}`);
      else Alert.alert('Contact Information', `No phone registered for ${name}`);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={[styles.modalCard, { backgroundColor: colors.surfaceContainerLow, borderColor: colors.outline }]}>
          <View style={styles.modalHeader}>
            <Text style={[styles.modalTitle, { color: colors.onSurface }]}>⚙️ Assignment Command Control</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Text style={[styles.closeText, { color: colors.onSurfaceVariant }]}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.contentScroll} contentContainerStyle={styles.scrollContent}>
            {/* Batch Info */}
            <View style={[styles.sectionBox, { backgroundColor: colors.surfaceContainerHigh }]}>
              <Text style={[styles.sectionTitle, { color: colors.primary }]}>
                Batch #{donation.id.toUpperCase()}
              </Text>
              <Text style={[styles.itemText, { color: colors.onSurface }]}>{donation.title}</Text>
              <Text style={[styles.subText, { color: colors.onSurfaceVariant }]}>
                {donation.totalKg} kg • {donation.totalServings} Servings • Status: {donation.status}
              </Text>
            </View>

            {/* Entities Detail */}
            <View style={styles.entityGrid}>
              <View style={[styles.entityBox, { backgroundColor: colors.surfaceContainer }]}>
                <Text style={[styles.entityLabel, { color: '#16A34A' }]}>🏪 DONOR</Text>
                <Text style={[styles.entityName, { color: colors.onSurface }]}>{donation.donorName}</Text>
                <TouchableOpacity
                  onPress={() => handleContact(donation.donorPhone, donation.donorName)}
                  style={styles.contactBtn}
                >
                  <Text style={styles.contactText}>📞 Contact Donor</Text>
                </TouchableOpacity>
              </View>

              <View style={[styles.entityBox, { backgroundColor: colors.surfaceContainer }]}>
                <Text style={[styles.entityLabel, { color: '#2563EB' }]}>🏠 CLAIMING NGO</Text>
                <Text style={[styles.entityName, { color: colors.onSurface }]}>
                  {donation.claimedByNgoName || 'Unclaimed'}
                </Text>
                <TouchableOpacity
                  onPress={() => handleContact(undefined, donation.claimedByNgoName)}
                  style={styles.contactBtn}
                >
                  <Text style={styles.contactText}>📞 Contact NGO</Text>
                </TouchableOpacity>
              </View>

              <View style={[styles.entityBox, { backgroundColor: colors.surfaceContainer }]}>
                <Text style={[styles.entityLabel, { color: '#9333EA' }]}>🚚 ASSIGNED DRIVER</Text>
                <Text style={[styles.entityName, { color: colors.onSurface }]}>
                  {donation.assignedVolunteerName || 'Unassigned'}
                </Text>
                <TouchableOpacity
                  onPress={() =>
                    handleContact(donation.assignedVolunteerPhone, donation.assignedVolunteerName)
                  }
                  style={styles.contactBtn}
                >
                  <Text style={styles.contactText}>📞 Contact Driver</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Admin Action Buttons */}
            <Text style={[styles.actionsHeader, { color: colors.onSurface }]}>ADMIN OVERRIDE CONTROLS</Text>

            <View style={styles.btnStack}>
              <Button
                title="🔄 Reassign Volunteer Driver"
                variant="primary"
                onPress={handleReassign}
                isLoading={loadingAction === 'reassign'}
              />
              <Button
                title="⚡ Force Route Recalculation"
                variant="secondary"
                onPress={handleForceRecalculate}
                isLoading={loadingAction === 'recalculate'}
              />
              <Button
                title="✓ Mark Delivery as Resolved"
                variant="outline"
                onPress={handleMarkResolved}
                isLoading={loadingAction === 'resolve'}
              />
              <Button
                title="❌ Cancel Driver Assignment"
                variant="outline"
                onPress={handleCancelAssignment}
                isLoading={loadingAction === 'cancel'}
                style={{ borderColor: colors.error }}
              />
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalCard: {
    width: '100%',
    maxWidth: 540,
    maxHeight: '85%',
    borderRadius: 20,
    borderWidth: 1,
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  closeBtn: {
    padding: 6,
  },
  closeText: {
    fontSize: 18,
    fontWeight: '700',
  },
  contentScroll: {
    flex: 1,
  },
  scrollContent: {
    gap: 12,
  },
  sectionBox: {
    padding: 14,
    borderRadius: 12,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 4,
  },
  itemText: {
    fontSize: 15,
    fontWeight: '700',
  },
  subText: {
    fontSize: 12,
    marginTop: 2,
  },
  entityGrid: {
    gap: 10,
  },
  entityBox: {
    padding: 12,
    borderRadius: 10,
  },
  entityLabel: {
    fontSize: 11,
    fontWeight: '800',
    marginBottom: 4,
  },
  entityName: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 6,
  },
  contactBtn: {
    alignSelf: 'flex-start',
  },
  contactText: {
    color: '#0284C7',
    fontSize: 12,
    fontWeight: '700',
  },
  actionsHeader: {
    fontSize: 13,
    fontWeight: '800',
    marginTop: 10,
    marginBottom: 6,
  },
  btnStack: {
    gap: 10,
    marginBottom: 10,
  },
});
