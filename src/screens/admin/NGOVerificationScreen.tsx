import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Modal, TouchableOpacity } from 'react-native';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { useTheme } from '../../context/ThemeContext';
import { ConfirmDialogModal } from '../../components/modals/ConfirmDialogModal';
import { CheckCircle, XCircle, FileText, X, ShieldCheck } from 'lucide-react-native';

const MOCK_QUEUE = [
  { id: 'ngo-99', name: 'St. Jude Community Center', taxId: 'TX-8819201', regNo: 'NGO-2025-102', capacity: '400 Meals/Day' },
  { id: 'ngo-100', name: 'Bay Area Relief Kitchen', taxId: 'TX-7741982', regNo: 'NGO-2026-004', capacity: '800 Meals/Day' },
  { id: 'ngo-101', name: 'Global Hope Alliance', taxId: 'TX-8820194', regNo: 'NGO-2026-881', capacity: '1,200 Meals/Day' },
];

export const NGOVerificationScreen = ({ navigation }: any) => {
  const { colors } = useTheme();
  const [queue, setQueue] = useState(MOCK_QUEUE);
  const [selectedNgo, setSelectedNgo] = useState<any>(null);
  const [docReviewNgo, setDocReviewNgo] = useState<any>(null);
  const [showRejectDialog, setShowRejectDialog] = useState(false);

  const handleApprove = (id: string) => {
    setQueue((prev) => prev.filter((item) => item.id !== id));
    navigation.navigate('ApprovalConfirmed');
  };

  const handleConfirmReject = () => {
    if (selectedNgo) {
      setQueue((prev) => prev.filter((item) => item.id !== selectedNgo.id));
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Card variant="glass">
        <Badge label="VERIFICATION QUEUE" type="info" />
        <Text style={[styles.title, { color: colors.onSurface }]}>NGO Verification Queue</Text>
        <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>Review 80G tax status & government hygiene compliance</Text>
      </Card>

      {queue.map((item, index) => (
        <Card key={`${item.id}-${index}`} variant="container" style={{ marginTop: 8 }}>
          <View style={styles.rowBetween}>
            <Text style={[styles.ngoName, { color: colors.onSurface }]}>{item.name}</Text>
            <Badge label="PENDING REVIEW" type="warning" />
          </View>
          <Text style={[styles.ngoMeta, { color: colors.onSurfaceVariant }]}>Tax ID: {item.taxId} • Reg #: {item.regNo}</Text>
          <Text style={[styles.ngoMeta, { color: colors.onSurfaceVariant }]}>Daily Capacity: {item.capacity}</Text>

          <Button
            title="Review Uploaded Documents (2 files)"
            variant="outline"
            size="sm"
            icon={<FileText size={12} color={colors.primary} />}
            onPress={() => setDocReviewNgo(item)}
            style={{ marginTop: 8 }}
          />

          <View style={styles.btnRow}>
            <Button
              title="Reject Application"
              variant="danger"
              size="sm"
              icon={<XCircle size={12} color={colors.onErrorContainer} />}
              onPress={() => {
                setSelectedNgo(item);
                setShowRejectDialog(true);
              }}
              style={{ flex: 1 }}
            />
            <Button
              title="Approve NGO"
              variant="primary"
              size="sm"
              icon={<CheckCircle size={12} color={colors.onPrimary} />}
              onPress={() => handleApprove(item.id)}
              style={{ flex: 1 }}
            />
          </View>
        </Card>
      ))}

      {queue.length === 0 && (
        <Card variant="surface" style={{ alignItems: 'center', paddingVertical: 24, marginTop: 12 }}>
          <Text style={{ fontSize: 36 }}>✅</Text>
          <Text style={[styles.emptyTitle, { color: colors.onSurface }]}>Audit Queue Clear</Text>
          <Text style={[styles.emptySub, { color: colors.onSurfaceVariant }]}>All pending NGO applications have been processed.</Text>
        </Card>
      )}

      {/* Document Review Modal */}
      <Modal visible={!!docReviewNgo} transparent animationType="fade" onRequestClose={() => setDocReviewNgo(null)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.surfaceContainer, borderColor: colors.outlineVariant }]}>
            <View style={styles.rowBetween}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <ShieldCheck size={18} color={colors.primary} />
                <Text style={[styles.modalTitle, { color: colors.onSurface }]}>Document Inspector</Text>
              </View>
              <TouchableOpacity onPress={() => setDocReviewNgo(null)}>
                <X size={18} color={colors.onSurfaceVariant} />
              </TouchableOpacity>
            </View>

            <Text style={[styles.docSub, { color: colors.onSurfaceVariant }]}>
              Applicant: {docReviewNgo?.name} ({docReviewNgo?.taxId})
            </Text>

            <View style={[styles.docBox, { backgroundColor: colors.surfaceContainerLow }]}>
              <Text style={{ fontSize: 28 }}>📄</Text>
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={[styles.docName, { color: colors.onSurface }]}>80G Tax Exemption Certificate.pdf</Text>
                <Text style={{ fontSize: 11, color: colors.primary, fontWeight: '700' }}>STATUS: VERIFIED SECURE ✓</Text>
              </View>
            </View>

            <View style={[styles.docBox, { backgroundColor: colors.surfaceContainerLow }]}>
              <Text style={{ fontSize: 28 }}>🛡️</Text>
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={[styles.docName, { color: colors.onSurface }]}>Health Department Hygiene Permit.pdf</Text>
                <Text style={{ fontSize: 11, color: colors.primary, fontWeight: '700' }}>STATUS: VERIFIED SECURE ✓</Text>
              </View>
            </View>

            <Button title="Close Document Inspector" variant="primary" onPress={() => setDocReviewNgo(null)} style={{ marginTop: 16 }} />
          </View>
        </View>
      </Modal>

      <ConfirmDialogModal
        visible={showRejectDialog}
        onClose={() => setShowRejectDialog(false)}
        onConfirm={handleConfirmReject}
        title={`Reject ${selectedNgo?.name}?`}
        message="Rejecting this application will revoke pending surplus claim capabilities for this NGO."
        confirmText="Reject Application"
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingTop: 20 },
  title: { fontSize: 24, fontWeight: '800', marginTop: 4 },
  subtitle: { fontSize: 13, marginTop: 4 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  ngoName: { fontSize: 16, fontWeight: '700' },
  ngoMeta: { fontSize: 12, marginTop: 2 },
  btnRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  emptyTitle: { fontSize: 18, fontWeight: '700', marginTop: 6 },
  emptySub: { fontSize: 12, textAlign: 'center', marginTop: 4 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  modalCard: { width: '100%', borderRadius: 16, borderWidth: 1, padding: 20 },
  modalTitle: { fontSize: 16, fontWeight: '800' },
  docSub: { fontSize: 12, marginTop: 2, marginBottom: 12 },
  docBox: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 10, marginVertical: 4 },
  docName: { fontSize: 13, fontWeight: '700' },
});
