import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { useTheme } from '../../context/ThemeContext';
import { useDonations } from '../../context/DonationContext';
import { useAuth } from '../../context/AuthContext';
import { firestoreService } from '../../services/firebase/firestoreService';
import { locationService } from '../../services/location/locationService';
import { chatService } from '../../services/chat/chatService';
import { Allocation } from '../../types';
import { Bell, MapPin, Award, Settings as SettingsIcon, Navigation, QrCode, ShieldCheck, CheckCircle2, XCircle, MessageSquare } from 'lucide-react-native';
import { VolunteerQRPassModal } from '../../components/modals/VolunteerQRPassModal';
import { VolunteerChatModal } from '../../components/modals/VolunteerChatModal';

import { GpsAccuracyBadge } from '../../components/common/GpsAccuracyBadge';
import { LocationCoordinates } from '../../types/location';

export const VolunteerDashboardScreen = ({ navigation }: any) => {
  const { colors } = useTheme();
  const { activeMission, donations, refreshDonations } = useDonations();
  const { user } = useAuth();
  const [showQRPass, setShowQRPass] = useState<boolean>(false);
  const [showChatModal, setShowChatModal] = useState<boolean>(false);
  const [pendingAllocations, setPendingAllocations] = useState<Allocation[]>([]);
  const [unreadChatCount, setUnreadChatCount] = useState<number>(0);
  const [currentCoords, setCurrentCoords] = useState<LocationCoordinates | null>(null);
  const openCount = donations.filter((d) => d.status === 'claimed' || d.status === 'available').length;

  const currentVolunteerId = user?.id || 'vol-303';
  const currentVolunteerName = user?.name || 'Alex Mercer';

  // 1. Real-time Firestore Listener for Pending Volunteer Allocations
  useEffect(() => {
    const unsub = firestoreService.subscribeToPendingVolunteerAllocations(
      currentVolunteerId,
      (liveAllocations) => {
        setPendingAllocations(liveAllocations);
      }
    );
    return () => {
      if (unsub) unsub();
    };
  }, [currentVolunteerId]);

  // 2. Real-time High Accuracy GPS Tracking for Active Mission
  useEffect(() => {
    if (!activeMission?.id) return;

    let stopWatcher: (() => void) | null = null;

    // Start watching position and updating activeMissions/{missionId}
    locationService.watchLocationUpdates((coords) => {
      setCurrentCoords(coords);
      locationService.updateActiveMissionLocation(activeMission.id, currentVolunteerId, coords);
    }).then((unsub) => {
      stopWatcher = unsub;
    });

    // Unread count listener
    const unsubUnread = chatService.subscribeToUnreadCount(activeMission.id, currentVolunteerId, (count) => {
      setUnreadChatCount(count);
    });

    return () => {
      if (stopWatcher) stopWatcher();
      if (unsubUnread) unsubUnread();
      // Stop location sharing when mission completes/unmounts
      locationService.stopActiveMissionLocationSharing(activeMission.id);
    };
  }, [activeMission?.id, currentVolunteerId]);

  const handleAccept = async (allocId: string) => {
    try {
      await firestoreService.acceptAllocation(allocId, currentVolunteerId, currentVolunteerName);
      await refreshDonations();
      Alert.alert('Assignment Accepted', 'You have accepted the food pickup assignment.');
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to accept assignment.');
    }
  };

  const handleDeny = (allocId: string) => {
    Alert.alert(
      'Deny Assignment',
      'Are you sure you want to deny this assignment?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Deny Assignment',
          style: 'destructive',
          onPress: async () => {
            try {
              await firestoreService.denyAllocation(allocId, currentVolunteerId, currentVolunteerName);
              await refreshDonations();
            } catch (err: any) {
              Alert.alert('Error', err.message || 'Failed to deny assignment.');
            }
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      {/* Header */}
      <Card variant="glass" style={styles.header}>
        <View style={styles.rowBetween}>
          <View style={{ flex: 1, flexShrink: 1, paddingRight: 8 }}>
            <Text style={[styles.brandTitle, { color: colors.primary }]}>ResQMeal • Rescue Fleet</Text>
            <Text style={[styles.welcomeText, { color: colors.onSurface }]} numberOfLines={1} ellipsizeMode="tail">
              Hello, {currentVolunteerName}
            </Text>
            <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]} numberOfLines={1} ellipsizeMode="tail">
              Rating: 4.9 ★ • 42 Missions Rescued
            </Text>
          </View>
          <Badge label="RESCUE DRIVER" type="warning" />
        </View>

        {/* Icon Navigation Row */}
        <View style={styles.iconNavRow}>
          <TouchableOpacity style={[styles.iconNavBtn, { backgroundColor: colors.surfaceContainerLow }]} onPress={() => navigation.navigate('AvailablePickups')}>
            <MapPin size={18} color={colors.secondary} />
            <Text style={[styles.iconNavText, { color: colors.onSurface }]}>Open Pickups</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.iconNavBtn, { backgroundColor: colors.surfaceContainerLow }]} onPress={() => navigation.navigate('Achievements')}>
            <Award size={18} color={colors.tertiary} />
            <Text style={[styles.iconNavText, { color: colors.onSurface }]}>Badges</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.iconNavBtn, { backgroundColor: colors.surfaceContainerLow }]} onPress={() => navigation.navigate('Settings')}>
            <SettingsIcon size={18} color={colors.onSurfaceVariant} />
            <Text style={[styles.iconNavText, { color: colors.onSurface }]}>Settings</Text>
          </TouchableOpacity>
        </View>
      </Card>

      {/* PENDING VOLUNTEER ALLOCATION REQUEST CARDS */}
      {pendingAllocations.length > 0 && (
        <View style={{ marginBottom: 12 }}>
          <Text style={[styles.sectionHeaderTitle, { color: colors.primary, marginBottom: 8 }]}>
            🔔 Pending Dispatch Requests ({pendingAllocations.length})
          </Text>
          {pendingAllocations.map((alloc) => (
            <Card key={alloc.id} variant="container" style={{ marginBottom: 8, borderColor: colors.primary }}>
              <View style={styles.rowBetween}>
                <Badge label="DISPATCH REQUEST" type="warning" />
                <Text style={{ fontSize: 11, color: colors.secondary, fontWeight: '700' }}>Requires Response</Text>
              </View>

              <Text style={[styles.taskTitle, { color: colors.onSurface }]}>{alloc.foodName || 'Surplus Food Batch'}</Text>

              <Text style={[styles.stepAddr, { color: colors.onSurfaceVariant, marginVertical: 2 }]}>
                Donor: {alloc.donorName || 'Metro Fresh Market'} • Address: {alloc.pickupAddress || 'Local Address'}
              </Text>
              <Text style={[styles.stepAddr, { color: colors.onSurfaceVariant }]}>
                NGO Destination: {alloc.ngoName || 'Hope Shelter Express'}
              </Text>

              <View style={[styles.taskBtnRow, { marginTop: 10 }]}>
                <Button
                  title="Deny"
                  variant="outline"
                  icon={<XCircle size={14} color={colors.error} />}
                  onPress={() => handleDeny(alloc.id)}
                  style={{ flex: 1 }}
                />
                <Button
                  title="Accept Mission"
                  variant="primary"
                  icon={<CheckCircle2 size={14} color={colors.onPrimary} />}
                  onPress={() => handleAccept(alloc.id)}
                  style={{ flex: 1 }}
                />
              </View>
            </Card>
          ))}
        </View>
      )}

      {/* Today's Route AI Card */}
      <Card variant="glass" style={styles.routeCard}>
        <View style={styles.rowBetween}>
          <View>
            <Text style={[styles.cardTitle, { color: colors.onSurface }]}>Today's Dispatch Route</Text>
            <Text style={[styles.cardSubtitle, { color: colors.onSurfaceVariant }]}>Optimized by AI for maximum efficiency</Text>
          </View>
          <Button
            title="▶ Start GPS Nav"
            variant="primary"
            size="sm"
            icon={<Navigation size={14} color={colors.onPrimary} />}
            onPress={() => navigation.navigate('NavigationScreen', { donationId: activeMission?.id || 'batch-8491' })}
          />
        </View>

        {/* Live GPS Accuracy Badge */}
        {currentCoords && (
          <View style={{ marginVertical: 6 }}>
            <GpsAccuracyBadge
              accuracy={currentCoords.accuracy}
              accuracyCategory={currentCoords.accuracyCategory}
              isPrecise={currentCoords.isPrecise ?? true}
            />
          </View>
        )}

        {/* Map Graphic Box */}
        <View style={[styles.mapBox, { backgroundColor: colors.surfaceContainerLow, borderColor: colors.outlineVariant }]}>
          <View style={[styles.mapPin, { top: 15, left: 20, backgroundColor: colors.surfaceContainerHigh }]}>
            <Text style={[styles.pinLabel, { color: colors.onSurface }]}>🟢 Pickup: Market St</Text>
          </View>
          <View style={[styles.mapPin, { bottom: 20, right: 25, backgroundColor: colors.surfaceContainerHigh }]}>
            <Text style={[styles.pinLabel, { color: colors.onSurface }]}>🟠 Dropoff: Hope NGO</Text>
          </View>
          <Text style={[styles.mapWatermark, { color: colors.outlineVariant }]}>AI GPS TURN-BY-TURN VECTOR</Text>
        </View>
      </Card>

      {/* Today's Impact Widget Grid */}
      <View style={styles.statGrid}>
        <Card variant="container" style={styles.statCard}>
          <Text style={{ fontSize: 18, marginBottom: 2 }}>📦</Text>
          <Text style={[styles.statNum, { color: colors.onSurface }]}>
            200 <Text style={{ fontSize: 11, color: colors.onSurfaceVariant }}>kg</Text>
          </Text>
          <Text style={[styles.statLbl, { color: colors.onSurfaceVariant }]}>RESCUED TODAY</Text>
        </Card>
        <Card variant="container" style={styles.statCard}>
          <Text style={{ fontSize: 18, marginBottom: 2 }}>🥗</Text>
          <Text style={[styles.statNum, { color: colors.onSurface }]}>165</Text>
          <Text style={[styles.statLbl, { color: colors.onSurfaceVariant }]}>MEALS SAVED</Text>
        </Card>
        <Card variant="container" style={styles.statCard}>
          <Text style={{ fontSize: 18, marginBottom: 2 }}>🌱</Text>
          <Text style={[styles.statNum, { color: colors.onSurface }]}>
            420 <Text style={{ fontSize: 11, color: colors.onSurfaceVariant }}>kg</Text>
          </Text>
          <Text style={[styles.statLbl, { color: colors.onSurfaceVariant }]}>CO2 PREVENTED</Text>
        </Card>
      </View>

      {/* Assigned Rescue Tasks */}
      <View style={styles.sectionHeaderRow}>
        <Text style={[styles.sectionHeaderTitle, { color: colors.onSurface }]}>🚚 Active Mission Task</Text>
        <TouchableOpacity onPress={() => navigation.navigate('AvailablePickups')}>
          <Text style={[styles.linkBtn, { color: colors.primary }]}>Browse Open ({openCount}) →</Text>
        </TouchableOpacity>
      </View>

      {activeMission ? (
        <Card variant="container" style={{ ...styles.taskCardActive, borderColor: colors.primary }}>
          <View style={styles.rowBetween}>
            <Badge label="AWAITING PICKUP" type="warning" />
            <Text style={[styles.urgentTimer, { color: colors.error }]}>⏱️ Urgent - 15m</Text>
          </View>
          <Text style={[styles.taskTitle, { color: colors.onSurface }]}>{activeMission.title} ({activeMission.totalKg} kg)</Text>
          
          <View style={styles.stepRow}>
            <Text style={{ color: colors.secondary, fontSize: 16 }}>🔴</Text>
            <View style={{ marginLeft: 8 }}>
              <Text style={[styles.stepName, { color: colors.onSurface }]}>{activeMission.donorName}</Text>
              <Text style={[styles.stepAddr, { color: colors.onSurfaceVariant }]}>{activeMission.donorAddress}</Text>
            </View>
          </View>
          <View style={[styles.stepConnector, { backgroundColor: colors.outlineVariant }]} />
          <View style={styles.stepRow}>
            <Text style={{ color: colors.primary, fontSize: 16 }}>🟢</Text>
            <View style={{ marginLeft: 8 }}>
              <Text style={[styles.stepName, { color: colors.onSurface }]}>{activeMission.claimedByNgoName || 'Hope Shelter Express'}</Text>
              <Text style={[styles.stepAddr, { color: colors.onSurfaceVariant }]}>{activeMission.ngoAddress || '1088 Howard Street'}</Text>
            </View>
          </View>

          <View style={styles.taskBtnRow}>
            <Button
              title="GPS Nav"
              variant="primary"
              icon={<Navigation size={14} color={colors.onPrimary} />}
              onPress={() => navigation.navigate('NavigationScreen', { donationId: activeMission.id })}
              style={{ flex: 1 }}
            />
            <Button
              title={unreadChatCount > 0 ? `Chat (${unreadChatCount})` : 'Chat Donor'}
              variant="tonal"
              icon={<MessageSquare size={14} color={colors.primary} />}
              onPress={() => setShowChatModal(true)}
              style={{ flex: 1 }}
            />
            <Button
              title="QR Pass"
              variant="ai"
              icon={<ShieldCheck size={14} color={colors.onPrimaryContainer} />}
              onPress={() => setShowQRPass(true)}
              style={{ flex: 1 }}
            />
          </View>

          <VolunteerQRPassModal
            visible={showQRPass}
            onClose={() => setShowQRPass(false)}
            donationId={activeMission.id}
            volunteerName={currentVolunteerName}
            donorName={activeMission.donorName}
            donorAddress={activeMission.donorAddress}
            ngoName={activeMission.claimedByNgoName || 'Hope Shelter Express'}
          />

          <VolunteerChatModal
            visible={showChatModal}
            onClose={() => setShowChatModal(false)}
            missionId={activeMission.id}
            donationId={activeMission.id}
            volunteerId={currentVolunteerId}
            volunteerName={currentVolunteerName}
            volunteerPhone={user?.phone || '+1 (555) 492-1029'}
            donorId={activeMission.donorId || 'donor-1'}
            donorName={activeMission.donorName || 'Metro Fresh Market'}
            currentRole="volunteer"
            isMissionClosed={activeMission.status === 'delivered' || activeMission.status === 'cancelled'}
          />
        </Card>
      ) : (
        <Card variant="container" style={styles.taskCard}>
          <View style={styles.rowBetween}>
            <Badge label="OPEN MISSION" type="warning" />
            <Text style={[styles.urgentTimer, { color: colors.error }]}>⏱️ Urgent - 15m</Text>
          </View>
          <Text style={[styles.taskTitle, { color: colors.onSurface }]}>45 kg Fresh Bakery & Dairy</Text>
          
          <View style={styles.stepRow}>
            <Text style={{ color: colors.secondary, fontSize: 16 }}>🔴</Text>
            <View style={{ marginLeft: 8 }}>
              <Text style={[styles.stepName, { color: colors.onSurface }]}>Metro Fresh Market</Text>
              <Text style={[styles.stepAddr, { color: colors.onSurfaceVariant }]}>742 Evergreen Terrace • 0.8 km away</Text>
            </View>
          </View>
          <View style={[styles.stepConnector, { backgroundColor: colors.outlineVariant }]} />
          <View style={styles.stepRow}>
            <Text style={{ color: colors.primary, fontSize: 16 }}>🟢</Text>
            <View style={{ marginLeft: 8 }}>
              <Text style={[styles.stepName, { color: colors.onSurface }]}>Hope Shelter Express</Text>
              <Text style={[styles.stepAddr, { color: colors.onSurfaceVariant }]}>1088 Howard Street • 2.1 km</Text>
            </View>
          </View>

          <Button
            title="Start Pickup Mission"
            variant="primary"
            onPress={() => navigation.navigate('AvailablePickups')}
            style={{ marginTop: 12 }}
          />
        </Card>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingTop: 20 },
  header: { marginBottom: 16 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  brandTitle: { fontSize: 12, fontWeight: '700', letterSpacing: 0.5 },
  welcomeText: { fontSize: 24, fontWeight: '700', marginTop: 4 },
  subtitle: { fontSize: 13, marginTop: 2 },
  iconNavRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12, gap: 6 },
  iconNavBtn: { flex: 1, paddingVertical: 8, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  iconNavText: { fontSize: 10, fontWeight: '700', marginTop: 2 },
  routeCard: { marginBottom: 16 },
  cardTitle: { fontSize: 16, fontWeight: '700' },
  cardSubtitle: { fontSize: 12, marginTop: 2 },
  mapBox: { height: 110, borderRadius: 10, borderWidth: 1, marginTop: 12, justifyContent: 'center', alignItems: 'center', position: 'relative' },
  mapPin: { position: 'absolute', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12, borderWidth: 1 },
  pinLabel: { fontSize: 11, fontWeight: '600' },
  mapWatermark: { fontSize: 10, fontWeight: '700', letterSpacing: 2 },
  statGrid: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  statCard: { flex: 1, padding: 8, alignItems: 'center' },
  statNum: { fontSize: 18, fontWeight: '800' },
  statLbl: { fontSize: 8, fontWeight: '700', marginTop: 2, textAlign: 'center' },
  sectionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  sectionHeaderTitle: { fontSize: 18, fontWeight: '700' },
  linkBtn: { fontSize: 12, fontWeight: '700' },
  pendingCard: { marginBottom: 12, borderWidth: 2, borderColor: '#EAB308' },
  detailMetaRow: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 2 },
  detailMetaLabel: { fontSize: 12 },
  detailMetaVal: { fontSize: 12, fontWeight: '700' },
  actionBtnRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  taskCardActive: { marginBottom: 10, borderWidth: 1 },
  taskCard: { marginBottom: 10 },
  urgentTimer: { fontSize: 12, fontWeight: '700' },
  taskTitle: { fontSize: 17, fontWeight: '700', marginVertical: 6 },
  stepRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 4 },
  stepConnector: { width: 2, height: 14, marginLeft: 7, marginVertical: 1 },
  stepName: { fontSize: 14, fontWeight: '700' },
  stepAddr: { fontSize: 12 },
  taskBtnRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
});
