import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { useTheme } from '../../context/ThemeContext';
import { useDonations } from '../../context/DonationContext';
import { useAuth } from '../../context/AuthContext';
import { Camera, Plus, Award, Bell, MapPin, Settings as SettingsIcon, User as UserIcon, BarChart2, QrCode } from 'lucide-react-native';

export const DonorDashboardScreen = ({ navigation }: any) => {
  const { colors } = useTheme();
  const { donations } = useDonations();
  const { user } = useAuth();
  const activeDonations = donations.filter((d) => d.status !== 'delivered' && d.status !== 'cancelled');

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      {/* Header Greeting */}
      <Card variant="glass" style={styles.header}>
        <View style={styles.rowBetween}>
          <View style={{ flex: 1, flexShrink: 1, paddingRight: 8 }}>
            <Text style={[styles.brandTitle, { color: colors.primary }]}>ResQMeal • Donor Portal</Text>
            <Text style={[styles.welcomeText, { color: colors.onSurface }]} numberOfLines={1} ellipsizeMode="tail">
              Good morning, {user?.name || 'Metro Fresh Market'}
            </Text>
            <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]} numberOfLines={1} ellipsizeMode="tail">
              AI assistant found 3 local NGOs needing fresh produce today.
            </Text>
          </View>
          <Badge label="VERIFIED DONOR" type="success" />
        </View>

        {/* Quick Action Navigation Icon Bar */}
        <View style={styles.iconNavRow}>
          <TouchableOpacity style={[styles.iconNavBtn, { backgroundColor: colors.surfaceContainerLow }]} onPress={() => navigation.navigate('Heatmap')}>
            <MapPin size={18} color={colors.secondary} />
            <Text style={[styles.iconNavText, { color: colors.onSurface }]}>NGO Radar</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.iconNavBtn, { backgroundColor: colors.surfaceContainerLow }]} onPress={() => navigation.navigate('Leaderboard')}>
            <Award size={18} color={colors.tertiary} />
            <Text style={[styles.iconNavText, { color: colors.onSurface }]}>Rankings</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.iconNavBtn, { backgroundColor: colors.surfaceContainerLow }]} onPress={() => navigation.navigate('Settings')}>
            <SettingsIcon size={18} color={colors.onSurfaceVariant} />
            <Text style={[styles.iconNavText, { color: colors.onSurface }]}>Settings</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.btnRow}>
          <Button
            title="AI Food Scanner"
            variant="ai"
            icon={<Camera size={16} color={colors.onPrimaryContainer} />}
            onPress={() => navigation.navigate('AIFoodScanner')}
            style={{ flex: 1, marginRight: 6 }}
          />
          <Button
            title="+ Donate Surplus"
            variant="primary"
            icon={<Plus size={16} color={colors.onPrimary} />}
            onPress={() => navigation.navigate('DonateFood')}
            style={{ flex: 1, marginLeft: 6 }}
          />
        </View>
      </Card>

      {/* Hero Impact Overview Widget */}
      <TouchableOpacity activeOpacity={0.9} onPress={() => navigation.navigate('FoodRescueScore')}>
        <Card variant="glass" style={styles.impactWidget}>
          <View style={styles.rowBetween}>
            <Text style={[styles.widgetTitle, { color: colors.onSurface }]}>Total Impact Overview</Text>
            <Text style={[styles.detailsLink, { color: colors.primary }]}>Score Details →</Text>
          </View>
          <Text style={[styles.widgetSubtitle, { color: colors.onSurfaceVariant }]}>Your contributions are reshaping local food equity.</Text>

          <View style={styles.impactRow}>
            <View style={styles.statBox}>
              <Text style={[styles.statBigNumber, { color: colors.primary }]}>2.4k</Text>
              <Text style={[styles.statLabel, { color: colors.onSurfaceVariant }]}>MEALS DONATED</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={[styles.statBigNumberSecondary, { color: colors.secondary }]}>850</Text>
              <Text style={[styles.statLabel, { color: colors.onSurfaceVariant }]}>PEOPLE FED</Text>
            </View>
            <View style={styles.scoreGaugeBox}>
              <View style={[styles.gaugeRing, { borderColor: colors.surfaceContainerHighest, borderTopColor: colors.primary, borderRightColor: colors.primary }]}>
                <Text style={[styles.scoreValue, { color: colors.onSurface }]}>940</Text>
                <Text style={[styles.scoreSubText, { color: colors.onSurfaceVariant }]}>SCORE</Text>
              </View>
            </View>
          </View>
        </Card>
      </TouchableOpacity>

      {/* Current Badge Card */}
      <TouchableOpacity activeOpacity={0.9} onPress={() => navigation.navigate('Achievements')}>
        <Card variant="container" style={styles.badgeWidget}>
          <View style={styles.badgeHeader}>
            <View style={[styles.badgeIconCircle, { backgroundColor: colors.surfaceContainerHighest, borderColor: colors.primaryFixed }]}>
              <Text style={{ fontSize: 26 }}>🎖️</Text>
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={[styles.badgeTitle, { color: colors.onSurface }]}>Silver Rescuer Status</Text>
              <Text style={[styles.badgeSubtitle, { color: colors.onSurfaceVariant }]}>250 lbs remaining until Gold Level</Text>
            </View>
          </View>

          <View style={[styles.progressTrack, { backgroundColor: colors.surfaceContainerHighest }]}>
            <View style={[styles.progressFill, { width: '70%', backgroundColor: colors.primary }]} />
          </View>
        </Card>
      </TouchableOpacity>

      {/* Active Rescue Batches Feed */}
      <View style={styles.sectionHeaderRow}>
        <Text style={[styles.sectionHeaderTitle, { color: colors.onSurface }]}>📦 Active Rescue Batches</Text>
        <TouchableOpacity onPress={() => navigation.navigate('DonationHistory')}>
          <Text style={[styles.historyLinkText, { color: colors.primary }]}>View Audit History →</Text>
        </TouchableOpacity>
      </View>

      {activeDonations.length === 0 ? (
        <Card variant="container" style={{ padding: 20, alignItems: 'center' }}>
          <Text style={{ color: colors.onSurfaceVariant, fontSize: 13 }}>No active dispatches. Create a new donation listing!</Text>
        </Card>
      ) : (
        activeDonations.map((batch, idx) => (
          <Card key={`${batch.id}-${idx}`} variant="container" style={styles.batchCard}>
            <View style={styles.rowBetween}>
              <Badge label={batch.id.toUpperCase()} type="warning" />
              <Text style={[styles.timerText, { color: colors.secondary }]}>⏱️ Expiring in 12h</Text>
            </View>
            <Text style={[styles.cardTitle, { color: colors.onSurface }]}>{batch.title}</Text>
            <Text style={[styles.cardMeta, { color: colors.onSurfaceVariant }]}>
              Quantity: <Text style={{ color: colors.primary, fontWeight: '700' }}>{batch.totalKg} kg</Text> • {batch.totalServings} Servings
            </Text>
            <Text style={[styles.cardMeta, { color: colors.onSurfaceVariant }]}>
              Assigned Driver: <Text style={{ color: colors.onSurface }}>{batch.assignedVolunteerName || 'Searching nearby drivers...'}</Text>
            </Text>

            <View style={styles.batchCardBtnRow}>
              <Button
                title="Details"
                variant="outline"
                size="sm"
                onPress={() => navigation.navigate('DonationDetails', { donationId: batch.id })}
                style={{ flex: 1, marginRight: 2 }}
              />
              <Button
                title="Scan Driver QR 📷"
                variant="ai"
                size="sm"
                icon={<QrCode size={13} color={colors.onPrimaryContainer} />}
                onPress={() => navigation.navigate('QRScanner', { expectedId: batch.id, type: 'pickup' })}
                style={{ flex: 1, marginHorizontal: 2 }}
              />
              <Button
                title="Track"
                variant="primary"
                size="sm"
                onPress={() => navigation.navigate('DonationTracking', { donationId: batch.id })}
                style={{ flex: 1, marginLeft: 2 }}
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
  brandTitle: { fontSize: 12, fontWeight: '700', letterSpacing: 0.5 },
  welcomeText: { fontSize: 24, fontWeight: '700', marginTop: 4 },
  subtitle: { fontSize: 13, marginTop: 2 },
  iconNavRow: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 12, gap: 6 },
  iconNavBtn: { flex: 1, paddingVertical: 8, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  iconNavText: { fontSize: 10, fontWeight: '700', marginTop: 2 },
  btnRow: { flexDirection: 'row', marginTop: 4 },
  impactWidget: { marginBottom: 16 },
  widgetTitle: { fontSize: 16, fontWeight: '700' },
  detailsLink: { fontSize: 12, fontWeight: '700' },
  widgetSubtitle: { fontSize: 12, marginTop: 2, marginBottom: 16 },
  impactRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  statBox: { flex: 1 },
  statBigNumber: { fontSize: 32, fontWeight: '800' },
  statBigNumberSecondary: { fontSize: 32, fontWeight: '800' },
  statLabel: { fontSize: 10, fontWeight: '700', marginTop: 2, letterSpacing: 0.5 },
  scoreGaugeBox: { width: 75, height: 75, justifyContent: 'center', alignItems: 'center' },
  gaugeRing: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scoreValue: { fontSize: 16, fontWeight: '800' },
  scoreSubText: { fontSize: 8, fontWeight: '700' },
  badgeWidget: { marginBottom: 16, padding: 16 },
  badgeHeader: { flexDirection: 'row', alignItems: 'center' },
  badgeIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  badgeTitle: { fontSize: 16, fontWeight: '700' },
  badgeSubtitle: { fontSize: 12, marginTop: 2 },
  progressTrack: { height: 8, borderRadius: 4, marginTop: 16, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 4 },
  sectionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 8 },
  sectionHeaderTitle: { fontSize: 18, fontWeight: '700' },
  historyLinkText: { fontSize: 12, fontWeight: '700' },
  batchCard: { marginBottom: 10 },
  timerText: { fontSize: 12, fontWeight: '600' },
  cardTitle: { fontSize: 17, fontWeight: '700', marginTop: 6 },
  cardMeta: { fontSize: 13, marginTop: 4 },
  batchCardBtnRow: { flexDirection: 'row', marginTop: 12 },
});
