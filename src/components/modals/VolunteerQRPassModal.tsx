import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { Card } from '../common/Card';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import { QRCodeDisplay } from '../common/QRCodeDisplay';
import { firestoreService } from '../../services/firebase/firestoreService';
import { qrService } from '../../services/qrService';
import { QrCode, RefreshCw, X, ShieldCheck, CheckCircle2 } from 'lucide-react-native';

export interface VolunteerQRPassModalProps {
  visible: boolean;
  onClose: () => void;
  donationId: string;
  allocationId?: string;
  volunteerId?: string;
  volunteerName?: string;
  donorName?: string;
  donorAddress?: string;
  quantity?: string;
  ngoName?: string;
  status?: string;
}

export const VolunteerQRPassModal: React.FC<VolunteerQRPassModalProps> = ({
  visible,
  onClose,
  donationId,
  allocationId,
  volunteerId = 'vol-303',
  volunteerName = 'Alex Mercer',
  donorName = 'Metro Fresh Market',
  donorAddress = '742 Evergreen Terrace',
  quantity = '45 kg',
  ngoName = 'Hope Shelter Express',
  status = 'active',
}) => {
  const { colors } = useTheme();
  const [rawPayload, setRawPayload] = useState<string>('');
  const [qrStatus, setQrStatus] = useState<string>('ACTIVE (Expires in 10m)');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // Initialize or fetch active QR token payload
  const fetchOrCreateQrToken = async () => {
    setIsLoading(true);
    try {
      if (allocationId) {
        const { rawPayload: existingPayload, qrToken } =
          await firestoreService.getActiveVolunteerQr(allocationId);
        if (existingPayload && qrToken?.status === 'active') {
          setRawPayload(existingPayload);
          setQrStatus('ACTIVE (Expires in 10m)');
          setIsLoading(false);
          return;
        }
      }

      // Generate dynamic secure allocation & QR token in Firestore
      const result = await firestoreService.createAllocation({
        donationId,
        donorId: 'donor-1',
        volunteerId,
        volunteerName,
        ngoId: 'ngo-101',
      });
      setRawPayload(result.rawPayload);
      setQrStatus('ACTIVE (Expires in 5m)');
    } catch (err) {
      console.warn('fetchOrCreateQrToken error:', err);
      // Secure local fallback payload using shared qrService
      const secureToken = firestoreService.generateSecureToken();
      const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();
      const fallbackPayload = qrService.generatePickupPayload(
        allocationId || donationId,
        volunteerId,
        'donor-1',
        secureToken,
        expiresAt
      );
      setRawPayload(fallbackPayload);
      setQrStatus('ACTIVE (Expires in 5m)');
    } finally {
      setIsLoading(false);
    }
  };

  // Safe manual rotation / refresh of QR token
  const handleRotateQr = async () => {
    setIsRefreshing(true);
    try {
      if (allocationId || donationId) {
        const rotated = await firestoreService.rotateVolunteerQr(allocationId || donationId, volunteerId);
        setRawPayload(rotated.rawPayload);
        setQrStatus('ACTIVE - NEW TOKEN GENERATED');
      } else {
        const secureToken = firestoreService.generateSecureToken();
        const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();
        const fallbackPayload = qrService.generatePickupPayload(
          'batch-8491',
          volunteerId,
          'donor-1',
          secureToken,
          expiresAt
        );
        setRawPayload(fallbackPayload);
        setQrStatus('ACTIVE - NEW TOKEN GENERATED');
      }
    } catch (err) {
      console.warn('Rotate QR token error:', err);
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    if (visible && donationId) {
      fetchOrCreateQrToken();
    }
  }, [visible, donationId]);

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View
          style={[
            styles.modalContainer,
            { backgroundColor: colors.background, borderColor: colors.outlineVariant },
          ]}
        >
          {/* Top Header Bar */}
          <View style={styles.topRow}>
            <View style={styles.titleGroup}>
              <ShieldCheck size={22} color={colors.primary} />
              <Text style={[styles.headerTitle, { color: colors.onSurface }]}>Food Pickup Verification</Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={[styles.closeBtn, { backgroundColor: colors.surfaceContainerHigh }]}
            >
              <X size={18} color={colors.onSurface} />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.scrollContent}>
            <Card variant="glass" style={styles.infoCard}>
              <Badge label="SINGLE-USE SECURE HANDOVER PASS" type="warning" />
              <Text style={[styles.instructionText, { color: colors.onSurface }]}>
                Ask the donor to scan this QR code to confirm food handover.
              </Text>
            </Card>

            {/* Vector QR Code Display */}
            <View
              style={[
                styles.qrWrapper,
                { backgroundColor: colors.surfaceContainerLow, borderColor: colors.primary },
              ]}
            >
              {isLoading ? (
                <View style={styles.loadingBox}>
                  <ActivityIndicator size="large" color={colors.primary} />
                  <Text style={[styles.loadingText, { color: colors.onSurface }]}>
                    Generating Secure QR Token...
                  </Text>
                </View>
              ) : rawPayload ? (
                <QRCodeDisplay
                  value={rawPayload}
                  size={210}
                  color={colors.onSurface}
                  backgroundColor={colors.surfaceContainerLow}
                />
              ) : null}

              <Text style={[styles.statusBadge, { color: colors.primary }]}>
                STATUS: {qrStatus}
              </Text>

              <Text style={[styles.securityNotice, { color: colors.onSurfaceVariant }]}>
                🔒 Cryptographically signed • Auto-invalidates after scanning
              </Text>
            </View>

            {/* Verification Metadata Card */}
            <Card variant="container" style={styles.detailsCard}>
              <View style={styles.detailRow}>
                <Text style={[styles.detailLabel, { color: colors.onSurfaceVariant }]}>Donation / Pickup ID:</Text>
                <Text style={[styles.detailValue, { color: colors.onSurface }]}>#{donationId.toUpperCase()}</Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={[styles.detailLabel, { color: colors.onSurfaceVariant }]}>Donor Name / Business:</Text>
                <Text style={[styles.detailValue, { color: colors.onSurface }]}>{donorName}</Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={[styles.detailLabel, { color: colors.onSurfaceVariant }]}>Pickup Location:</Text>
                <Text style={[styles.detailValue, { color: colors.onSurface }]}>{donorAddress}</Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={[styles.detailLabel, { color: colors.onSurfaceVariant }]}>Food Quantity:</Text>
                <Text style={[styles.detailValue, { color: colors.primary }]}>{quantity}</Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={[styles.detailLabel, { color: colors.onSurfaceVariant }]}>Assigned Volunteer:</Text>
                <Text style={[styles.detailValue, { color: colors.onSurface }]}>{volunteerName}</Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={[styles.detailLabel, { color: colors.onSurfaceVariant }]}>Allocated NGO:</Text>
                <Text style={[styles.detailValue, { color: colors.onSurface }]}>{ngoName}</Text>
              </View>
            </Card>

            {/* Refresh QR Button */}
            <Button
              title={isRefreshing ? 'Revoking Old QR & Generating New...' : 'Refresh QR'}
              variant="outline"
              icon={<RefreshCw size={16} color={colors.primary} />}
              onPress={handleRotateQr}
              isLoading={isRefreshing}
              style={{ marginTop: 14 }}
            />

            <Button
              title="Close QR Pass"
              variant="primary"
              onPress={onClose}
              style={{ marginTop: 8 }}
            />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    maxHeight: '90%',
    padding: 20,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  titleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    flexShrink: 1,
    paddingRight: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    flex: 1,
    flexShrink: 1,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    paddingBottom: 24,
  },
  infoCard: {
    marginBottom: 14,
  },
  instructionText: {
    fontSize: 15,
    fontWeight: '700',
    marginTop: 6,
    lineHeight: 20,
  },
  qrWrapper: {
    padding: 20,
    borderRadius: 16,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  loadingBox: {
    height: 210,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 13,
    fontWeight: '700',
    marginTop: 10,
  },
  statusBadge: {
    fontSize: 12,
    fontWeight: '800',
    marginTop: 10,
    letterSpacing: 0.5,
  },
  securityNotice: {
    fontSize: 11,
    marginTop: 4,
    textAlign: 'center',
  },
  detailsCard: {
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: 12,
    flexShrink: 1,
  },
  detailValue: {
    fontSize: 12,
    fontWeight: '700',
    flexShrink: 1,
    textAlign: 'right',
  },
});
