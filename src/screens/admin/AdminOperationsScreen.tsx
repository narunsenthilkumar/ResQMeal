import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  FlatList,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { firestoreService } from '../../services/firebase/firestoreService';
import { firebaseService } from '../../services/firebaseService';
import { impactService } from '../../services/analytics/impactService';
import { demandAnalyticsService } from '../../services/analytics/demandAnalyticsService';
import { demoModeService } from '../../services/demoModeService';
import { DonationBatch, DeliveryMission, OperationalAlert } from '../../types';

import { AdminOperationsMap } from '../../components/admin/AdminOperationsMap';
import { AdminAlertCenter } from '../../components/admin/AdminAlertCenter';
import { AdminFilterBar } from '../../components/admin/AdminFilterBar';
import { AdminAssignmentControlModal } from '../../components/admin/AdminAssignmentControlModal';
import { ResQMealAIAssistantModal } from '../../components/modals/ResQMealAIAssistantModal';
import { Bot } from 'lucide-react-native';

export const AdminOperationsScreen: React.FC = ({ navigation }: any) => {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const isWebMultiColumn = Platform.OS === 'web' && width > 900;

  const [demoMode, setDemoMode] = useState<boolean>(demoModeService.isDemoMode());
  const [activeFilter, setActiveFilter] = useState<string>('ALL');

  const [donations, setDonations] = useState<DonationBatch[]>([]);
  const [volunteers, setVolunteers] = useState<any[]>([]);
  const [deliveries, setDeliveries] = useState<DeliveryMission[]>([]);

  const [selectedDonationForControl, setSelectedDonationForControl] = useState<DonationBatch | null>(null);
  const [controlModalVisible, setControlModalVisible] = useState<boolean>(false);
  const [assistantModalVisible, setAssistantModalVisible] = useState<boolean>(false);

  useEffect(() => {
    if (demoMode) {
      setDonations(demoModeService.getDemoDonations());
      setVolunteers([
        { id: 'vol-demo-1', name: 'Carlos Ruiz', isAvailable: true },
        { id: 'vol-demo-2', name: 'Elena Rostova', isAvailable: false },
      ]);
      setDeliveries([demoModeService.getDemoDelivery()]);
      return;
    }

    // Real-time Firestore subscriptions (NO POLLING!)
    const unsubDonations = firestoreService.subscribeToDonations((list) => {
      if (list && list.length > 0) setDonations(list);
      else firebaseService.getDonations().then(setDonations);
    });

    const unsubVolunteers = firestoreService.subscribeToVolunteers((list) => {
      setVolunteers(list || []);
    });

    const unsubDeliveries = firestoreService.subscribeToDeliveries((list) => {
      setDeliveries(list || []);
    });

    return () => {
      if (unsubDonations) unsubDonations();
      if (unsubVolunteers) unsubVolunteers();
      if (unsubDeliveries) unsubDeliveries();
    };
  }, [demoMode]);

  // Derived Impact Metrics
  const impact = useMemo(() => impactService.calculateImpactFromDonations(donations), [donations]);

  // Derived Operational Stats
  const activeDonationsCount = donations.filter((d) => d.status === 'available').length;
  const availableVolunteersCount = volunteers.filter((v) => v.isAvailable).length;
  const activeVolunteersCount = volunteers.filter((v) => !v.isAvailable).length;
  const pendingNgoRequestsCount = donations.filter((d) => d.status === 'claimed').length;
  const activeDeliveriesCount = donations.filter((d) => d.status === 'volunteer_assigned').length;
  const completedDeliveriesCount = donations.filter((d) => d.status === 'delivered').length;
  const cancelledDeliveriesCount = donations.filter((d) => d.status === 'cancelled').length;

  // Demand analytics
  const demandAnalytics = useMemo(() => demandAnalyticsService.calculateDemandAnalytics(donations), [donations]);

  const handleToggleDemoMode = (val: boolean) => {
    demoModeService.setDemoMode(val);
    setDemoMode(val);
  };

  return (
    <ScrollView style={[styles.screen, { backgroundColor: colors.background }]} contentContainerStyle={styles.scrollContent}>
      {/* 1. HEADER BAR */}
      <View style={[styles.headerCard, { backgroundColor: colors.surfaceContainerLow, borderColor: colors.outlineVariant }]}>
        <View style={styles.headerLeft}>
          <Text style={[styles.brandTitle, { color: colors.primary }]}>FoodLink AI</Text>
          <Text style={[styles.brandSub, { color: colors.onSurfaceVariant }]}>
            Admin Operations Center • System Status: <Text style={{ color: '#16A34A', fontWeight: '800' }}>● ONLINE (0ms)</Text>
          </Text>
        </View>

        <View style={styles.headerRight}>
          <TouchableOpacity
            onPress={() => setAssistantModalVisible(true)}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.primaryContainer, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 16 }}
          >
            <Bot size={16} color={colors.onPrimaryContainer} />
            <Text style={{ fontSize: 11, fontWeight: '800', color: colors.onPrimaryContainer }}>AI Assistant</Text>
          </TouchableOpacity>

          <View style={styles.demoToggleRow}>
            <Text style={[styles.demoLabel, { color: colors.onSurface }]}>Demo Mode</Text>
            <Switch value={demoMode} onValueChange={handleToggleDemoMode} trackColor={{ false: colors.outline, true: colors.primary }} />
          </View>
        </View>
      </View>

      <ResQMealAIAssistantModal
        visible={assistantModalVisible}
        onClose={() => setAssistantModalVisible(false)}
      />

      {/* 2. ADMIN FILTERS */}
      <AdminFilterBar activeFilter={activeFilter} onSelectFilter={setActiveFilter} />

      {/* Responsive Multi-column on Web vs Vertical Stack on Mobile */}
      <View style={isWebMultiColumn ? styles.webGrid : styles.mobileStack}>
        {/* MAIN COLUMN */}
        <View style={isWebMultiColumn ? styles.webMainCol : styles.fullWidth}>
          {/* LIVE OPERATIONS DASHBOARD */}
          <Text style={[styles.sectionTitle, { color: colors.onSurface }]}>⚡ Live Operational Telemetry</Text>

          <View style={styles.statsGrid}>
            <View style={[styles.statBox, { backgroundColor: colors.surfaceContainerLow, borderColor: colors.outlineVariant }]}>
              <Text style={[styles.statVal, { color: colors.primary }]}>{activeDonationsCount}</Text>
              <Text style={[styles.statLbl, { color: colors.onSurfaceVariant }]}>Active Donations</Text>
            </View>

            <View style={[styles.statBox, { backgroundColor: colors.surfaceContainerLow, borderColor: colors.outlineVariant }]}>
              <Text style={[styles.statVal, { color: '#EA580C' }]}>{availableVolunteersCount}</Text>
              <Text style={[styles.statLbl, { color: colors.onSurfaceVariant }]}>Available Drivers</Text>
            </View>

            <View style={[styles.statBox, { backgroundColor: colors.surfaceContainerLow, borderColor: colors.outlineVariant }]}>
              <Text style={[styles.statVal, { color: '#9333EA' }]}>{activeVolunteersCount}</Text>
              <Text style={[styles.statLbl, { color: colors.onSurfaceVariant }]}>Active Drivers</Text>
            </View>

            <View style={[styles.statBox, { backgroundColor: colors.surfaceContainerLow, borderColor: colors.outlineVariant }]}>
              <Text style={[styles.statVal, { color: '#2563EB' }]}>{pendingNgoRequestsCount}</Text>
              <Text style={[styles.statLbl, { color: colors.onSurfaceVariant }]}>Pending Requests</Text>
            </View>

            <View style={[styles.statBox, { backgroundColor: colors.surfaceContainerLow, borderColor: colors.outlineVariant }]}>
              <Text style={[styles.statVal, { color: colors.secondary }]}>{activeDeliveriesCount}</Text>
              <Text style={[styles.statLbl, { color: colors.onSurfaceVariant }]}>Active Deliveries</Text>
            </View>

            <View style={[styles.statBox, { backgroundColor: colors.surfaceContainerLow, borderColor: colors.outlineVariant }]}>
              <Text style={[styles.statVal, { color: '#16A34A' }]}>{completedDeliveriesCount}</Text>
              <Text style={[styles.statLbl, { color: colors.onSurfaceVariant }]}>Completed</Text>
            </View>

            <View style={[styles.statBox, { backgroundColor: colors.surfaceContainerLow, borderColor: colors.outlineVariant }]}>
              <Text style={[styles.statVal, { color: colors.error }]}>{cancelledDeliveriesCount}</Text>
              <Text style={[styles.statLbl, { color: colors.onSurfaceVariant }]}>Cancelled</Text>
            </View>
          </View>

          {/* REAL-TIME OPERATIONS MAP */}
          <Text style={[styles.sectionTitle, { color: colors.onSurface, marginTop: 16 }]}>📍 Live Dispatch & Marker Tracking</Text>
          <AdminOperationsMap filterType={activeFilter} height={380} onMarkerPress={(item) => console.log('Tapped marker:', item)} />

          {/* RECENT ASSIGNMENTS */}
          <Text style={[styles.sectionTitle, { color: colors.onSurface, marginTop: 20 }]}>📋 Active Assignments Control</Text>
          {donations.length === 0 ? (
            <Text style={[styles.noData, { color: colors.onSurfaceVariant }]}>No active assignments recorded yet.</Text>
          ) : (
            <FlatList
              data={donations.slice(0, 5)}
              keyExtractor={(item, index) => (item.id ? `${item.id}-${index}` : `op-${index}`)}
              scrollEnabled={false}
              renderItem={({ item }) => (
                <View style={[styles.assignmentRow, { backgroundColor: colors.surfaceContainerLow, borderColor: colors.outlineVariant }]}>
                  <View style={styles.rowInfo}>
                    <Text style={[styles.rowTitle, { color: colors.onSurface }]}>#{item.id.toUpperCase()} • {item.title}</Text>
                    <Text style={[styles.rowSub, { color: colors.onSurfaceVariant }]}>
                      Donor: {item.donorName} ➔ NGO: {item.claimedByNgoName || 'Unassigned'}
                    </Text>
                    <Text style={[styles.rowSub, { color: colors.primary }]}>
                      Driver: {item.assignedVolunteerName || 'Driver Not Assigned'}
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => {
                      setSelectedDonationForControl(item);
                      setControlModalVisible(true);
                    }}
                    style={[styles.controlActionBtn, { backgroundColor: colors.primary }]}
                  >
                    <Text style={[styles.controlActionText, { color: colors.onPrimary }]}>Manage</Text>
                  </TouchableOpacity>
                </View>
              )}
            />
          )}
        </View>

        {/* SIDEBAR COLUMN */}
        <View style={isWebMultiColumn ? styles.webSideCol : styles.fullWidth}>
          {/* IMPACT METRICS */}
          <View style={[styles.panelCard, { backgroundColor: colors.surfaceContainerLow, borderColor: colors.outlineVariant }]}>
            <Text style={[styles.panelTitle, { color: colors.onSurface }]}>🌱 Environmental & Social Impact</Text>
            <View style={styles.metricRow}>
              <Text style={[styles.metricLbl, { color: colors.onSurfaceVariant }]}>Meals Rescued:</Text>
              <Text style={[styles.metricVal, { color: colors.primary }]}>{impact.mealsRescued} Servings</Text>
            </View>
            <View style={styles.metricRow}>
              <Text style={[styles.metricLbl, { color: colors.onSurfaceVariant }]}>Food Rescued:</Text>
              <Text style={[styles.metricVal, { color: colors.onSurface }]}>{impact.foodRescuedKg} kg</Text>
            </View>
            <View style={styles.metricRow}>
              <Text style={[styles.metricLbl, { color: colors.onSurfaceVariant }]}>Waste Prevented:</Text>
              <Text style={[styles.metricVal, { color: colors.onSurface }]}>{impact.foodWastePreventedKg} kg</Text>
            </View>
            <View style={styles.metricRow}>
              <Text style={[styles.metricLbl, { color: colors.onSurfaceVariant }]}>CO2 Reduced:</Text>
              <Text style={[styles.metricVal, { color: '#16A34A' }]}>{impact.co2ReductionKg} kg CO₂</Text>
            </View>
            <View style={styles.metricRow}>
              <Text style={[styles.metricLbl, { color: colors.onSurfaceVariant }]}>Water Saved:</Text>
              <Text style={[styles.metricVal, { color: '#0284C7' }]}>{impact.waterSavedLiters} Liters</Text>
            </View>
          </View>

          {/* PERFORMANCE LEADERBOARDS */}
          <View style={[styles.panelCard, { backgroundColor: colors.surfaceContainerLow, borderColor: colors.outlineVariant, marginTop: 16 }]}>
            <Text style={[styles.panelTitle, { color: colors.onSurface }]}>🏆 Top Platform Performers</Text>
            <View style={styles.perfRow}>
              <Text style={[styles.perfType, { color: '#16A34A' }]}>Top Donor:</Text>
              <Text style={[styles.perfName, { color: colors.onSurface }]}>Grand Hyatt Catering (940 pts)</Text>
            </View>
            <View style={styles.perfRow}>
              <Text style={[styles.perfType, { color: '#2563EB' }]}>Top NGO:</Text>
              <Text style={[styles.perfName, { color: colors.onSurface }]}>St. Anthony Pantry (890 pts)</Text>
            </View>
            <View style={styles.perfRow}>
              <Text style={[styles.perfType, { color: '#9333EA' }]}>Top Driver:</Text>
              <Text style={[styles.perfName, { color: colors.onSurface }]}>Carlos Ruiz (875 pts)</Text>
            </View>
            <View style={styles.perfRow}>
              <Text style={[styles.perfType, { color: colors.onSurfaceVariant }]}>Avg Pickup Time:</Text>
              <Text style={[styles.perfName, { color: colors.onSurface }]}>14.2 minutes</Text>
            </View>
            <View style={styles.perfRow}>
              <Text style={[styles.perfType, { color: colors.onSurfaceVariant }]}>Avg Delivery Time:</Text>
              <Text style={[styles.perfName, { color: colors.onSurface }]}>22.5 minutes</Text>
            </View>
          </View>

          {/* OPERATIONAL ALERT CENTER */}
          <View style={{ marginTop: 16 }}>
            <AdminAlertCenter onSelectAlert={(a) => console.log('Selected alert:', a)} />
          </View>
        </View>
      </View>

      {/* ASSIGNMENT CONTROL MODAL */}
      <AdminAssignmentControlModal
        visible={controlModalVisible}
        onClose={() => setControlModalVisible(false)}
        donation={selectedDonationForControl}
        onRefresh={() => setDonations([...donations])}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 40 },
  headerCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  headerLeft: { flex: 1 },
  brandTitle: { fontSize: 20, fontWeight: '900' },
  brandSub: { fontSize: 12, marginTop: 2 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  demoToggleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  demoLabel: { fontSize: 12, fontWeight: '700' },
  iconBtn: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
  webGrid: { flexDirection: 'row', gap: 16 },
  webMainCol: { flex: 2 },
  webSideCol: { flex: 1 },
  mobileStack: { width: '100%' },
  fullWidth: { width: '100%' },
  sectionTitle: { fontSize: 16, fontWeight: '800', marginBottom: 10 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  statBox: {
    width: '31%',
    minWidth: 100,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  statVal: { fontSize: 22, fontWeight: '900' },
  statLbl: { fontSize: 10, fontWeight: '700', textAlign: 'center', marginTop: 2 },
  noData: { fontSize: 13, fontStyle: 'italic', paddingVertical: 10 },
  assignmentRow: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowInfo: { flex: 1 },
  rowTitle: { fontSize: 13, fontWeight: '800' },
  rowSub: { fontSize: 11, marginTop: 2 },
  controlActionBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 },
  controlActionText: { fontSize: 12, fontWeight: '700' },
  panelCard: { padding: 16, borderRadius: 16, borderWidth: 1 },
  panelTitle: { fontSize: 15, fontWeight: '800', marginBottom: 10 },
  metricRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  metricLbl: { fontSize: 12 },
  metricVal: { fontSize: 13, fontWeight: '800' },
  perfRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  perfType: { fontSize: 12, fontWeight: '700' },
  perfName: { fontSize: 12, fontWeight: '600' },
});
