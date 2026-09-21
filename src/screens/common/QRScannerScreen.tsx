import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Linking } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { useTheme } from '../../context/ThemeContext';
import { useDonations } from '../../context/DonationContext';
import { useAuth } from '../../context/AuthContext';
import { firestoreService } from '../../services/firebase/firestoreService';
import { qrService } from '../../services/qrService';
import { QrCode, CheckCircle2, AlertCircle, Camera, RefreshCw, ArrowLeft } from 'lucide-react-native';

export const QRScannerScreen = ({ route, navigation }: any) => {
  const { colors } = useTheme();
  const { user } = useAuth();
  const { donations, refreshDonations } = useDonations();
  const expectedId = route?.params?.expectedId || 'batch-8491';

  const [permission, requestPermission] = useCameraPermissions();
  const [isProcessingScan, setIsProcessingScan] = useState<boolean>(false);
  const [scanOutcome, setScanOutcome] = useState<{
    success: boolean;
    message: string;
    handoverId?: string;
    donationId?: string;
    scannedAt?: string;
  } | null>(null);

  const targetDonation = donations.find((d) => d.id === expectedId) || {
    id: expectedId,
    title: 'Surplus Food Batch',
    donorName: user?.name || 'Metro Fresh Market',
    donorId: user?.id || 'donor-1',
    claimedByNgoName: 'Hope Shelter Express',
    assignedVolunteerName: 'Alex Mercer',
    totalKg: 45,
  };

  const handleBarcodeScanned = async ({ data }: { data: string }) => {
    // Prevent duplicate scans while processing
    if (isProcessingScan || scanOutcome?.success) return;
    setIsProcessingScan(true);

    try {
      const result = await qrService.processPickupHandover(
        data,
        user?.id || 'donor-1'
      );

      setScanOutcome({
        success: result.isValid,
        message: result.message,
        handoverId: result.handoverId,
        donationId: result.donationId || expectedId,
        scannedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      });

      if (result.isValid) {
        await refreshDonations();
      }
    } catch (err: any) {
      setScanOutcome({
        success: false,
        message: err.message || 'Unable to verify QR code. Please check your internet connection and try again.',
      });
    } finally {
      setIsProcessingScan(false);
    }
  };

  const handleSimulateScan = async () => {
    // Try finding active QR payload in Firestore first
    try {
      const activeQrRes = await firestoreService.getActiveVolunteerQr(expectedId);
      if (activeQrRes.rawPayload) {
        await handleBarcodeScanned({ data: activeQrRes.rawPayload });
        return;
      }
    } catch {
      // fallback
    }

    const rawToken = firestoreService.generateSecureToken();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();
    const mockPayload = qrService.generatePickupPayload(
      expectedId,
      'vol-303',
      user?.id || 'donor-1',
      rawToken,
      expiresAt
    );

    await handleBarcodeScanned({ data: mockPayload });
  };

  const handleScanAgain = () => {
    setIsProcessingScan(false);
    setScanOutcome(null);
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
      <Card variant="glass">
        <Badge label="DONOR HANDOVER SCANNER" type="ai" />
        <Text style={[styles.title, { color: colors.onSurface }]}>Scan Volunteer QR</Text>
        <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>
          Scan the QR code displayed by the volunteer to confirm food handover.
        </Text>
      </Card>

      {/* SECTION 7, 8, 18: Camera Viewfinder & Permission handling */}
      <Card variant="container" style={styles.scannerCard}>
        {!scanOutcome ? (
          <View style={styles.cameraContainer}>
            {permission?.granted ? (
              <CameraView
                style={styles.cameraView}
                barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
                onBarcodeScanned={isProcessingScan ? undefined : handleBarcodeScanned}
              >
                <View style={styles.overlayFrame}>
                  <View style={[styles.targetBox, { borderColor: colors.primary }]}>
                    <QrCode size={44} color={colors.primary} />
                  </View>

                  <Text style={styles.cameraHint}>
                    {isProcessingScan
                      ? 'Verifying QR...'
                      : 'Scan the QR code displayed by the volunteer.'}
                  </Text>
                </View>
              </CameraView>
            ) : (
              <View style={[styles.permissionBox, { backgroundColor: colors.surfaceContainerLow }]}>
                <Camera size={48} color={colors.primary} />
                <Text style={[styles.permissionText, { color: colors.onSurface }]}>
                  Camera Permission Required
                </Text>
                <Text style={[styles.permissionSub, { color: colors.onSurfaceVariant }]}>
                  Camera permission is required to scan the volunteer's QR code.
                </Text>

                <Button
                  title="Grant Camera Permission"
                  variant="primary"
                  onPress={requestPermission}
                  style={{ marginTop: 14 }}
                />

                <Button
                  title="Open Settings"
                  variant="outline"
                  onPress={() => Linking.openSettings().catch(() => {})}
                  style={{ marginTop: 6 }}
                />
              </View>
            )}
          </View>
        ) : (
          /* SECTION 17: Handover Outcome Card */
          <View
            style={[
              styles.resultBox,
              {
                backgroundColor: scanOutcome.success
                  ? colors.surfaceContainerHigh
                  : colors.surfaceContainerLow,
                borderColor: scanOutcome.success ? colors.primary : colors.error,
              },
            ]}
          >
            {scanOutcome.success ? (
              <>
                <View style={styles.successBadgeRow}>
                  <CheckCircle2 size={40} color={colors.primary} />
                  <View style={{ flex: 1, marginLeft: 10 }}>
                    <Text style={[styles.successTitle, { color: colors.primary }]}>
                      ✓ Food Handover Successful
                    </Text>
                    <Text style={[styles.successSub, { color: colors.onSurface }]}>
                      Your donation has been successfully handed over to the allocated volunteer.
                    </Text>
                  </View>
                </View>

                <Card variant="surface" style={styles.summaryCard}>
                  <View style={styles.summaryRow}>
                    <Text style={[styles.summaryLabel, { color: colors.onSurfaceVariant }]}>Donation ID:</Text>
                    <Text style={[styles.summaryVal, { color: colors.onSurface }]}>#{targetDonation.id.toUpperCase()}</Text>
                  </View>
                  <View style={styles.summaryRow}>
                    <Text style={[styles.summaryLabel, { color: colors.onSurfaceVariant }]}>Volunteer:</Text>
                    <Text style={[styles.summaryVal, { color: colors.onSurface }]}>
                      {targetDonation.assignedVolunteerName || 'Alex Mercer'}
                    </Text>
                  </View>
                  <View style={styles.summaryRow}>
                    <Text style={[styles.summaryLabel, { color: colors.onSurfaceVariant }]}>Handover Time:</Text>
                    <Text style={[styles.summaryVal, { color: colors.primary }]}>{scanOutcome.scannedAt}</Text>
                  </View>
                </Card>

                <Badge label="IN-APP MESSAGES SENT TO DONOR, VOLUNTEER & NGO" type="success" />
              </>
            ) : (
              <View style={{ alignItems: 'center', padding: 8 }}>
                <AlertCircle size={44} color={colors.error} />
                <Text style={[styles.errorTitle, { color: colors.error }]}>Handover Verification Failed</Text>
                <Text style={[styles.errorSub, { color: colors.onSurface }]}>{scanOutcome.message}</Text>
              </View>
            )}
          </View>
        )}

        {/* Action Buttons */}
        {!scanOutcome ? (
          <Button
            title={isProcessingScan ? 'Verifying QR...' : '📷 Simulate QR Scan (Testing)'}
            variant="ai"
            icon={<QrCode size={16} color={colors.onPrimaryContainer} />}
            onPress={handleSimulateScan}
            isLoading={isProcessingScan}
            style={{ marginTop: 14 }}
          />
        ) : (
          <View style={styles.actionBtnRow}>
            {!scanOutcome.success && (
              <Button
                title="Try Scanning Again"
                variant="outline"
                icon={<RefreshCw size={14} color={colors.onSurface} />}
                onPress={handleScanAgain}
                style={{ flex: 1 }}
              />
            )}
            <Button
              title="Return to Donor Dashboard"
              variant="primary"
              icon={<ArrowLeft size={14} color={colors.onPrimary} />}
              onPress={() => navigation.navigate('DonorTabs')}
              style={{ flex: 1 }}
            />
          </View>
        )}
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingTop: 20 },
  title: { fontSize: 22, fontWeight: '800', marginTop: 4 },
  subtitle: { fontSize: 13, marginTop: 4 },
  scannerCard: { marginTop: 14 },
  cameraContainer: {
    height: 250,
    borderRadius: 16,
    overflow: 'hidden',
  },
  cameraView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  overlayFrame: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  targetBox: {
    width: 175,
    height: 175,
    borderRadius: 16,
    borderWidth: 3,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  cameraHint: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
    marginTop: 12,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  permissionBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    borderRadius: 16,
  },
  permissionText: {
    fontSize: 16,
    fontWeight: '800',
    marginTop: 10,
  },
  permissionSub: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 18,
  },
  resultBox: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 2,
    gap: 12,
  },
  successBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  successTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  successSub: {
    fontSize: 12,
    marginTop: 2,
    lineHeight: 16,
  },
  summaryCard: {
    padding: 12,
    gap: 6,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  summaryLabel: {
    fontSize: 12,
  },
  summaryVal: {
    fontSize: 12,
    fontWeight: '700',
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '800',
    marginTop: 8,
  },
  errorSub: {
    fontSize: 13,
    marginTop: 4,
    textAlign: 'center',
    lineHeight: 18,
  },
  actionBtnRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 14,
  },
});
