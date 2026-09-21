import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { useTheme } from '../../context/ThemeContext';
import { ConfirmDialogModal } from '../../components/modals/ConfirmDialogModal';
import { Shield, Users, FileCheck, MapPin, BarChart2, ChevronRight, Bell, Settings as SettingsIcon } from 'lucide-react-native';

export const AdminDashboardScreen = ({ navigation }: any) => {
  const { colors } = useTheme();
  const [rejectedIds, setRejectedIds] = useState<string[]>([]);
  const [selectedNgo, setSelectedNgo] = useState<any>(null);
  const [showRejectDialog, setShowRejectDialog] = useState(false);

  const handleConfirmReject = () => {
    if (selectedNgo) {
      setRejectedIds((prev) => [...prev, selectedNgo.id]);
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      {/* System Control Header */}
      <Card variant="glass" style={styles.header}>
        <View style={styles.rowBetween}>
          <View>
            <Text style={[styles.brandTitle, { color: colors.error }]}>ResQMeal • System Admin</Text>
            <Text style={[styles.welcomeText, { color: colors.onSurface }]}>Executive Control Center</Text>
            <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>Geospatial Intelligence & Security Audit Control</Text>
          </View>
          <Badge label="SYSTEM HIGH" type="error" />
        </View>

        {/* Quick Icon Navigation Row */}
        <View style={styles.iconNavRow}>
          <TouchableOpacity style={[styles.iconNavBtn, { backgroundColor: colors.surfaceContainerLow }]} onPress={() => navigation.navigate('NGOVerification')}>
            <FileCheck size={18} color={colors.primary} />
            <Text style={[styles.iconNavText, { color: colors.onSurface }]}>Audits</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.iconNavBtn, { backgroundColor: colors.surfaceContainerLow }]} onPress={() => navigation.navigate('UserManagement')}>
            <Users size={18} color={colors.secondary} />
            <Text style={[styles.iconNavText, { color: colors.onSurface }]}>Users</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.iconNavBtn, { backgroundColor: colors.surfaceContainerLow }]} onPress={() => navigation.navigate('Heatmap')}>
            <MapPin size={18} color={colors.tertiary} />
            <Text style={[styles.iconNavText, { color: colors.onSurface }]}>Heatmap</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.iconNavBtn, { backgroundColor: colors.surfaceContainerLow }]} onPress={() => navigation.navigate('DonationAnalytics')}>
            <BarChart2 size={18} color={colors.onSurfaceVariant} />
            <Text style={[styles.iconNavText, { color: colors.onSurface }]}>Analytics</Text>
          </TouchableOpacity>
        </View>
      </Card>

      {/* Metric Cards Grid */}
      <View style={styles.statGrid}>
        <Card variant="container" style={styles.statCard}>
          <Text style={[styles.statNum, { color: colors.primary }]}>
            45.2k <Text style={{ fontSize: 11, color: colors.onSurfaceVariant }}>lbs</Text>
          </Text>
          <Text style={[styles.statLbl, { color: colors.onSurfaceVariant }]}>TOTAL SURPLUS RESCUED</Text>
        </Card>
        <Card variant="container" style={styles.statCard}>
          <Text style={[styles.statNumSecondary, { color: colors.secondary }]}>3</Text>
          <Text style={[styles.statLbl, { color: colors.onSurfaceVariant }]}>PENDING NGO AUDITS</Text>
        </Card>
        <Card variant="container" style={styles.statCard}>
          <Text style={[styles.statNum, { color: colors.primary }]}>98.4%</Text>
          <Text style={[styles.statLbl, { color: colors.onSurfaceVariant }]}>SYSTEM SAFETY SCORE</Text>
        </Card>
      </View>

      {/* Verification Queue */}
      <View style={styles.sectionHeaderRow}>
        <Text style={[styles.sectionHeaderTitle, { color: colors.onSurface }]}>🛡️ NGO Verification Queue</Text>
        <Badge label={`${3 - rejectedIds.length} PENDING`} type="warning" />
      </View>

      {/* NGO Card 1 */}
      {!rejectedIds.includes('ngo-1') && (
        <Card variant="container" style={styles.ngoQueueCard}>
          <View style={styles.rowBetween}>
            <View style={styles.rowAlign}>
              <Text style={{ fontSize: 20, marginRight: 8 }}>🏢</Text>
              <View>
                <Text style={[styles.ngoName, { color: colors.onSurface }]}>Global Hope Alliance</Text>
                <Text style={[styles.ngoLoc, { color: colors.onSurfaceVariant }]}>New York, USA • Tax ID #88-20194</Text>
              </View>
            </View>
            <Badge label="TAX AUDIT" type="warning" />
          </View>

          <View style={styles.cardActionsRow}>
            <Button
              title="Reject"
              variant="danger"
              size="sm"
              onPress={() => {
                setSelectedNgo({ id: 'ngo-1', name: 'Global Hope Alliance' });
                setShowRejectDialog(true);
              }}
              style={{ flex: 1, marginRight: 4 }}
            />
            <Button
              title="Approve NGO"
              variant="primary"
              size="sm"
              onPress={() => navigation.navigate('ApprovalConfirmed')}
              style={{ flex: 1, marginLeft: 4 }}
            />
          </View>
        </Card>
      )}

      {/* NGO Card 2 */}
      {!rejectedIds.includes('ngo-2') && (
        <Card variant="container" style={styles.ngoQueueCard}>
          <View style={styles.rowBetween}>
            <View style={styles.rowAlign}>
              <Text style={{ fontSize: 20, marginRight: 8 }}>🤝</Text>
              <View>
                <Text style={[styles.ngoName, { color: colors.onSurface }]}>Unity Kitchens</Text>
                <Text style={[styles.ngoLoc, { color: colors.onSurfaceVariant }]}>London, UK • License Pending</Text>
              </View>
            </View>
            <Badge label="DOCS PENDING" type="info" />
          </View>

          <View style={styles.cardActionsRow}>
            <Button
              title="Review Documents"
              variant="outline"
              size="sm"
              onPress={() => navigation.navigate('NGOVerification')}
              style={{ flex: 1 }}
            />
          </View>
        </Card>
      )}

      {/* Quick Management Suite */}
      <Text style={[styles.sectionHeaderTitle, { color: colors.onSurface }]}>⚡ Quick Admin Suite</Text>

      <TouchableOpacity onPress={() => navigation.navigate('NGOVerification')}>
        <Card variant="container" style={styles.toolCard}>
          <Text style={styles.toolIcon}>📋</Text>
          <View style={{ flex: 1 }}>
            <Text style={[styles.toolTitle, { color: colors.onSurface }]}>Full NGO Verification Audit</Text>
            <Text style={[styles.toolSub, { color: colors.onSurfaceVariant }]}>Inspect tax certificates & facility compliance</Text>
          </View>
          <ChevronRight size={18} color={colors.primary} />
        </Card>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('UserManagement')}>
        <Card variant="container" style={styles.toolCard}>
          <Text style={styles.toolIcon}>👥</Text>
          <View style={{ flex: 1 }}>
            <Text style={[styles.toolTitle, { color: colors.onSurface }]}>User Management Directory</Text>
            <Text style={[styles.toolSub, { color: colors.onSurfaceVariant }]}>Manage accounts, roles & access permissions</Text>
          </View>
          <ChevronRight size={18} color={colors.primary} />
        </Card>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('Heatmap')}>
        <Card variant="container" style={styles.toolCard}>
          <Text style={styles.toolIcon}>🗺️</Text>
          <View style={{ flex: 1 }}>
            <Text style={[styles.toolTitle, { color: colors.onSurface }]}>Geospatial Surplus Heatmap</Text>
            <Text style={[styles.toolSub, { color: colors.onSurfaceVariant }]}>Surplus supply vs high-need density zones</Text>
          </View>
          <ChevronRight size={18} color={colors.primary} />
        </Card>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('DonationAnalytics')}>
        <Card variant="container" style={styles.toolCard}>
          <Text style={styles.toolIcon}>📊</Text>
          <View style={{ flex: 1 }}>
            <Text style={[styles.toolTitle, { color: colors.onSurface }]}>Waste Reduction Analytics</Text>
            <Text style={[styles.toolSub, { color: colors.onSurfaceVariant }]}>Monthly rescue volume & carbon offset reports</Text>
          </View>
          <ChevronRight size={18} color={colors.primary} />
        </Card>
      </TouchableOpacity>

      <ConfirmDialogModal
        visible={showRejectDialog}
        onClose={() => setShowRejectDialog(false)}
        onConfirm={handleConfirmReject}
        title={`Reject ${selectedNgo?.name}?`}
        message="Rejecting this application will remove it from the pending queue."
        confirmText="Reject Application"
      />
    </ScrollView>
  );
};

export const VerificationQueueScreen = ({ navigation }: any) => {
  return <AdminDashboardScreen navigation={navigation} />;
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingTop: 20 },
  header: { marginBottom: 16 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rowAlign: { flexDirection: 'row', alignItems: 'center' },
  brandTitle: { fontSize: 12, fontWeight: '700', letterSpacing: 0.5 },
  welcomeText: { fontSize: 24, fontWeight: '700', marginTop: 4 },
  subtitle: { fontSize: 13, marginTop: 2 },
  iconNavRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12, gap: 6 },
  iconNavBtn: { flex: 1, paddingVertical: 8, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  iconNavText: { fontSize: 10, fontWeight: '700', marginTop: 2 },
  statGrid: { flexDirection: 'row', gap: 6, marginBottom: 16 },
  statCard: { flex: 1, padding: 8, alignItems: 'center' },
  statNum: { fontSize: 18, fontWeight: '800' },
  statNumSecondary: { fontSize: 18, fontWeight: '800' },
  statLbl: { fontSize: 8, fontWeight: '700', marginTop: 2, textAlign: 'center' },
  sectionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  sectionHeaderTitle: { fontSize: 18, fontWeight: '700', marginVertical: 6 },
  ngoQueueCard: { marginBottom: 10 },
  ngoName: { fontSize: 15, fontWeight: '700' },
  ngoLoc: { fontSize: 12 },
  cardActionsRow: { flexDirection: 'row', marginTop: 12 },
  toolCard: { flexDirection: 'row', alignItems: 'center', padding: 16, marginBottom: 6 },
  toolIcon: { fontSize: 24, marginRight: 16 },
  toolTitle: { fontSize: 15, fontWeight: '700' },
  toolSub: { fontSize: 12, marginTop: 2 },
});
