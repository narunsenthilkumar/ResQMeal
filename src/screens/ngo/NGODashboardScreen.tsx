import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { useTheme } from '../../context/ThemeContext';
import { useDonations } from '../../context/DonationContext';
import { useAuth } from '../../context/AuthContext';
import { Bell, MapPin, Award, Settings as SettingsIcon, ShieldCheck, Bot, Sparkles } from 'lucide-react-native';
import { ResQMealAIAssistantModal } from '../../components/modals/ResQMealAIAssistantModal';

export const NGODashboardScreen = ({ navigation }: any) => {
  const { colors } = useTheme();
  const { donations, claimDonation } = useDonations();
  const { user } = useAuth();
  const [showAssistantModal, setShowAssistantModal] = useState(false);
  const availableItems = donations.filter((d) => d.status === 'available');

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      {/* Top Header */}
      <Card variant="glass" style={styles.header}>
        <View style={styles.rowBetween}>
          <View style={{ flex: 1, flexShrink: 1, paddingRight: 8 }}>
            <Text style={[styles.brandTitle, { color: colors.primary }]}>ResQMeal • NGO Portal</Text>
            <Text style={[styles.welcomeText, { color: colors.onSurface }]} numberOfLines={1} ellipsizeMode="tail">
              {user?.name || 'Hope Shelter Express'}
            </Text>
            <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]} numberOfLines={1} ellipsizeMode="tail">
              Verified Receiving Partner • License #NGO-8829
            </Text>
          </View>
          <Badge label="ACTIVE NGO" type="success" />
        </View>

        {/* Quick Icon Navigation Row */}
        <View style={styles.iconNavRow}>
          <TouchableOpacity style={[styles.iconNavBtn, { backgroundColor: colors.primaryContainer }]} onPress={() => setShowAssistantModal(true)}>
            <Bot size={18} color={colors.onPrimaryContainer} />
            <Text style={[styles.iconNavText, { color: colors.onPrimaryContainer, fontWeight: '800' }]}>AI Assistant</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.iconNavBtn, { backgroundColor: colors.surfaceContainerLow }]} onPress={() => navigation.navigate('Heatmap')}>
            <MapPin size={18} color={colors.secondary} />
            <Text style={[styles.iconNavText, { color: colors.onSurface }]}>Surplus Radar</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.iconNavBtn, { backgroundColor: colors.surfaceContainerLow }]} onPress={() => navigation.navigate('Leaderboard')}>
            <Award size={18} color={colors.tertiary} />
            <Text style={[styles.iconNavText, { color: colors.onSurface }]}>Leaderboard</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.iconNavBtn, { backgroundColor: colors.surfaceContainerLow }]} onPress={() => navigation.navigate('Settings')}>
            <SettingsIcon size={18} color={colors.onSurfaceVariant} />
            <Text style={[styles.iconNavText, { color: colors.onSurface }]}>Settings</Text>
          </TouchableOpacity>
        </View>
      </Card>

      <ResQMealAIAssistantModal
        visible={showAssistantModal}
        onClose={() => setShowAssistantModal(false)}
      />

      {/* Main Grid: Storage Capacity & Quick Metrics */}
      <View style={styles.gridRow}>
        <Card variant="glass" style={styles.storageCard}>
          <View style={styles.rowBetween}>
            <Text style={[styles.cardSectionTitle, { color: colors.onSurface }]}>Storage Capacity</Text>
            <Badge label="COLD & DRY" type="info" />
          </View>
          <Text style={[styles.cardSubtitle, { color: colors.onSurfaceVariant }]}>Current Facility Usage</Text>
          
          <View style={styles.gaugeContainer}>
            <View style={[styles.gaugeOuter, { borderColor: colors.surfaceContainerHighest, borderTopColor: colors.primary, borderRightColor: colors.primary }]}>
              <View style={styles.gaugeInner}>
                <Text style={[styles.gaugeValue, { color: colors.onSurface }]}>64%</Text>
                <Text style={[styles.gaugeLabel, { color: colors.primary }]}>FULL</Text>
              </View>
            </View>
          </View>

          <View style={styles.rowBetween}>
            <Text style={[styles.gaugeMetaText, { color: colors.onSurfaceVariant }]}>
              <Text style={{ color: colors.primary, fontWeight: '700' }}>3,200</Text> lbs used
            </Text>
            <Text style={[styles.gaugeMetaText, { color: colors.onSurfaceVariant }]}>5,000 lbs max</Text>
          </View>
        </Card>

        {/* Quick Stats Row */}
        <View style={styles.statsCol}>
          <Card variant="container" style={styles.statMetricCard}>
            <Text style={{ fontSize: 20 }}>🚚</Text>
            <Text style={[styles.statCardTitle, { color: colors.onSurfaceVariant }]}>Today's Deliveries</Text>
            <Text style={[styles.statNumber, { color: colors.onSurface }]}>14</Text>
            <Text style={{ color: colors.primary, fontSize: 11, fontWeight: '600', marginTop: 2 }}>↗ +3 from yesterday</Text>
          </Card>

          <Card variant="container" style={styles.statMetricCard}>
            <Text style={{ fontSize: 20 }}>⏳</Text>
            <Text style={[styles.statCardTitle, { color: colors.onSurfaceVariant }]}>Pending Claims</Text>
            <Text style={[styles.statNumber, { color: colors.onSurface }]}>{availableItems.length}</Text>
            <Text style={{ color: colors.secondary, fontSize: 11, fontWeight: '600', marginTop: 2 }}>Requires Action</Text>
          </Card>
        </View>
      </View>

      {/* Active Donors Nearby Map Preview Card */}
      <Card variant="glass" style={styles.mapCard}>
        <View style={styles.rowBetween}>
          <View style={styles.rowAlign}>
            <Text style={{ fontSize: 18, marginRight: 6 }}>📍</Text>
            <Text style={[styles.cardSectionTitle, { color: colors.onSurface }]}>Active Donors Nearby</Text>
          </View>
          <Badge label="4 LIVE NODES" type="warning" />
        </View>
        <Text style={[styles.cardSubtitle, { color: colors.onSurfaceVariant }]}>Surplus food availability within 5 km radius</Text>
        
        <View style={[styles.mapGraphicBox, { backgroundColor: colors.surfaceContainerLow, borderColor: colors.outlineVariant }]}>
          <View style={[styles.mapPin1, { backgroundColor: colors.surfaceContainerHigh, borderColor: colors.outlineVariant }]}>
            <Text style={[styles.pinText, { color: colors.onSurface }]}>🟢 150 lbs</Text>
          </View>
          <View style={[styles.mapPin2, { backgroundColor: colors.surfaceContainerHigh }]}>
            <Text style={[styles.pinText, { color: colors.onSurface }]}>🟠 80 lbs</Text>
          </View>
          <View style={[styles.mapPin3, { backgroundColor: colors.surfaceContainerHigh }]}>
            <Text style={[styles.pinText, { color: colors.onSurface }]}>🟢 200 lbs</Text>
          </View>
          <Text style={[styles.mapWatermark, { color: colors.outlineVariant }]}>GRID LOGISTICS RADAR MAP</Text>
        </View>

        <Button
          title="Open Interactive Radar Map →"
          variant="outline"
          onPress={() => navigation.navigate('Heatmap')}
          style={{ marginTop: 4 }}
        />
      </Card>

      {/* Available Surplus Feed */}
      <View style={styles.sectionHeaderRow}>
        <Text style={[styles.sectionHeaderTitle, { color: colors.onSurface }]}>📡 Available Surplus Feed</Text>
        <TouchableOpacity onPress={() => navigation.navigate('IncomingDonations')}>
          <Text style={[styles.filterBtnText, { color: colors.primary }]}>VIEW ALL FEED ⚙️</Text>
        </TouchableOpacity>
      </View>

      {availableItems.length === 0 ? (
        <Card variant="container" style={{ alignItems: 'center', padding: 20 }}>
          <Text style={{ color: colors.onSurfaceVariant, fontSize: 14 }}>No active surplus batches pending in your sector.</Text>
        </Card>
      ) : (
        availableItems.map((item, idx) => (
          <Card key={`${item.id}-${idx}`} variant="container" style={styles.feedCard}>
            <View style={styles.rowBetween}>
              <Badge label="PRODUCE" type="success" />
              <Text style={[styles.timerText, { color: colors.secondary }]}>⏱️ Expires in 4 Hours</Text>
            </View>

            <View style={styles.rowBetween}>
              <View style={{ flex: 1, paddingRight: 8 }}>
                <Text style={[styles.feedTitle, { color: colors.onSurface }]}>{item.title}</Text>
                <Text style={[styles.feedDonor, { color: colors.onSurfaceVariant }]}>{item.donorName} • Downtown Sector</Text>
              </View>
              <Text style={[styles.weightText, { color: colors.primary }]}>
                {item.totalKg} <Text style={{ fontSize: 14, color: colors.onSurfaceVariant }}>kg</Text>
              </Text>
            </View>

            <View style={[styles.feedFooter, { borderTopColor: colors.outlineVariant }]}>
              <Text style={[styles.servingsText, { color: colors.onSurfaceVariant }]}>
                🥗 ~{item.totalServings || Math.round(item.totalKg * 2.2)} meals provided
              </Text>
              <Button
                title="Claim Surplus Batch"
                variant="primary"
                size="sm"
                onPress={() => {
                  claimDonation(item.id, user?.id || 'ngo-101', user?.name || 'Hope Shelter Express', '1088 Howard Street');
                  navigation.navigate('AssignVolunteer', { donationId: item.id });
                }}
              />
            </View>
          </Card>
        ))
      )}
    </ScrollView>
  );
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
  gridRow: { marginBottom: 16 },
  storageCard: { marginBottom: 10 },
  cardSectionTitle: { fontSize: 16, fontWeight: '700' },
  cardSubtitle: { fontSize: 12, marginTop: 2, marginBottom: 10 },
  gaugeContainer: { alignItems: 'center', marginVertical: 12 },
  gaugeOuter: {
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  gaugeInner: { alignItems: 'center' },
  gaugeValue: { fontSize: 24, fontWeight: '800' },
  gaugeLabel: { fontSize: 9, fontWeight: '700', letterSpacing: 1 },
  gaugeMetaText: { fontSize: 13 },
  statsCol: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  statMetricCard: { flex: 1, padding: 12 },
  statCardTitle: { fontSize: 11, fontWeight: '600', marginTop: 4 },
  statNumber: { fontSize: 24, fontWeight: '800', marginTop: 2 },
  mapCard: { marginBottom: 16 },
  mapGraphicBox: {
    height: 120,
    borderRadius: 10,
    borderWidth: 1,
    marginVertical: 8,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  mapWatermark: { fontSize: 10, fontWeight: '700', letterSpacing: 2 },
  mapPin1: { position: 'absolute', top: 15, left: 20, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12, borderWidth: 1 },
  mapPin2: { position: 'absolute', bottom: 20, right: 30, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  mapPin3: { position: 'absolute', top: 30, right: 70, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  pinText: { fontSize: 11, fontWeight: '600' },
  sectionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6, marginTop: 4 },
  sectionHeaderTitle: { fontSize: 18, fontWeight: '700' },
  filterBtnText: { fontSize: 11, fontWeight: '700', letterSpacing: 0.5 },
  feedCard: { marginBottom: 10 },
  timerText: { fontSize: 12, fontWeight: '600' },
  feedTitle: { fontSize: 17, fontWeight: '700', marginTop: 4 },
  feedDonor: { fontSize: 12, marginTop: 2 },
  weightText: { fontSize: 22, fontWeight: '800' },
  feedFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, paddingTop: 8, borderTopWidth: 1 },
  servingsText: { fontSize: 12, fontWeight: '500' },
});
