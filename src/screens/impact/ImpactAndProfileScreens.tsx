import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Image } from 'react-native';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { EditProfileModal } from '../../components/modals/EditProfileModal';
import { DropdownPickerModal, DropdownOption } from '../../components/modals/DropdownPickerModal';
import { ConfirmDialogModal } from '../../components/modals/ConfirmDialogModal';
import { User, Award, Shield, Settings as SettingsIcon, Bell, FileText, QrCode, LogOut, ChevronRight, Download, Share2, Trash2 } from 'lucide-react-native';

const LANGUAGES: DropdownOption[] = [
  { id: 'en', label: 'English (US) 🇺🇸', subtitle: 'Default Application Language' },
  { id: 'es', label: 'Spanish (Español) 🇪🇸', subtitle: 'Spanish Translation' },
  { id: 'fr', label: 'French (Français) 🇫🇷', subtitle: 'French Translation' },
  { id: 'hi', label: 'Hindi (हिंदी) 🇮🇳', subtitle: 'Hindi Translation' },
];

export const LeaderboardScreen = () => {
  const { colors } = useTheme();
  const [sectorFilter, setSectorFilter] = useState('All');

  const LEADERBOARD = [
    { rank: 1, name: 'Metro Fresh Market & Bakery', score: '1,240 kg', badge: '🥇 Gold Hero', sector: 'Donor' },
    { rank: 2, name: 'Grand Hyatt Catering', score: '980 kg', badge: '🥈 Silver Hero', sector: 'Donor' },
    { rank: 3, name: 'Hope Shelter Foundation', score: '850 kg', badge: '🥉 Bronze Hero', sector: 'NGO' },
    { rank: 4, name: 'Downtown Express Courier', score: '720 kg', badge: '⚡ Speedy Rescuer', sector: 'Volunteer' },
  ];

  const filtered = LEADERBOARD.filter((item) => {
    if (sectorFilter === 'All') return true;
    return item.sector.toLowerCase() === sectorFilter.toLowerCase();
  });

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Card variant="glass">
        <Badge label="COMMUNITY LEADERBOARD 🏆" type="ai" />
        <Text style={[styles.title, { color: colors.onSurface }]}>Top Surplus Heroes</Text>
        <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>Community ranking based on verified food rescued & distributed</Text>
      </Card>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginVertical: 8 }}>
        <View style={styles.chipRow}>
          {['All', 'Donor', 'NGO', 'Volunteer'].map((sec) => {
            const isSelected = sectorFilter === sec;
            return (
              <TouchableOpacity
                key={sec}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: isSelected ? colors.primary : colors.surfaceContainerLow,
                    borderColor: isSelected ? colors.primary : colors.outlineVariant,
                  },
                ]}
                onPress={() => setSectorFilter(sec)}
              >
                <Text style={{ fontSize: 11, fontWeight: '700', color: isSelected ? colors.onPrimary : colors.onSurface }}>
                  {sec}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      {filtered.map((item) => (
        <Card key={item.rank} variant="container" style={{ marginTop: 8 }}>
          <View style={styles.rowBetween}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Text style={[styles.rankText, { color: colors.primaryFixed }]}>#{item.rank}</Text>
              <Text style={{ fontSize: 11, color: colors.onSurfaceVariant }}>{item.sector}</Text>
            </View>
            <Badge label={item.badge} type="success" />
          </View>
          <Text style={[styles.nameText, { color: colors.onSurface }]}>{item.name}</Text>
          <Text style={[styles.scoreText, { color: colors.onSurfaceVariant }]}>Volume Rescued: {item.score}</Text>
        </Card>
      ))}
    </ScrollView>
  );
};

export const AchievementsScreen = () => {
  const { colors } = useTheme();

  const BADGES = [
    { name: 'Master Rescuer 🏆', desc: 'Completed over 500+ successful food rescues', unlocked: true, category: 'Milestone' },
    { name: 'Eco Warrior 🌿', desc: 'Prevented 1.2 Tons of CO2 greenhouse emissions', unlocked: true, category: 'Impact' },
    { name: 'Speedy Dispatch ⚡', desc: 'Average pickup response & dispatch under 15 mins', unlocked: true, category: 'Speed' },
    { name: 'AI Route Optimizer 🤖', desc: 'Consistently follows AI-recommended turn-by-turn routes', unlocked: true, category: 'AI' },
    { name: '10,000 Meals Club 🍲', desc: 'Rescued and distributed over 10,000 individual portions', unlocked: false, category: 'Hero' },
  ];

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Card variant="glass">
        <Badge label="BADGES & CERTIFICATES 🎖️" type="ai" />
        <Text style={[styles.title, { color: colors.onSurface }]}>Achievements & Badges</Text>
        <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>Unlocked milestones and verified sector achievements</Text>
      </Card>

      {BADGES.map((badge, idx) => (
        <Card key={idx} variant={badge.unlocked ? 'container' : 'surface'} style={{ marginTop: 8 }}>
          <View style={styles.rowBetween}>
            <Text style={[styles.nameText, { color: colors.onSurface }]}>{badge.name}</Text>
            <Badge label={badge.unlocked ? 'UNLOCKED ✅' : 'LOCKED 🔒'} type={badge.unlocked ? 'success' : 'neutral'} />
          </View>
          <Text style={[styles.descText, { color: colors.onSurfaceVariant }]}>{badge.desc}</Text>
        </Card>
      ))}
    </ScrollView>
  );
};

export const ImpactReportSummaryScreen = ({ navigation }: any) => {
  const { colors } = useTheme();

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Card variant="glass">
        <Badge label="VERIFIED COMMUNITY IMPACT 📊" type="success" />
        <Text style={[styles.title, { color: colors.onSurface }]}>Impact Report Summary</Text>
        <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>Verified environmental, social & tax exemption metrics</Text>
      </Card>

      <Card variant="container" style={{ marginTop: 16 }}>
        <Text style={[styles.sectionHeader, { color: colors.onSurface }]}>Eco & Social Metrics 🍲</Text>
        <Text style={[styles.metricLine, { color: colors.onSurface }]}>🍲 35,500 Meals Served to Shelter Beneficiaries</Text>
        <Text style={[styles.metricLine, { color: colors.onSurface }]}>🌱 26.9 Tons CO2 Emissions Prevented</Text>
        <Text style={[styles.metricLine, { color: colors.onSurface }]}>💵 $42,000 USD Tax Exempt Savings Realized</Text>
        <Text style={[styles.metricLine, { color: colors.onSurface }]}>⚡ 98.4% AI Match Efficiency Rate</Text>

        <Button
          title="Download PDF Impact Certificate"
          variant="primary"
          icon={<Download size={14} color={colors.onPrimary} />}
          onPress={() => navigation.navigate('Certificates')}
          style={{ marginTop: 16 }}
        />
      </Card>
    </ScrollView>
  );
};

export const UserProfileScreen = ({ navigation }: any) => {
  const { colors } = useTheme();
  const { user, role, logout } = useAuth();

  const [showEditModal, setShowEditModal] = useState(false);
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);

  const getRoleDetails = () => {
    switch (role) {
      case 'donor':
        return {
          title: 'Surplus Food Donor',
          emoji: '🏬',
          badgeLabel: 'GOLD DONOR HERO 🥇',
          subSector: 'Luxury Hotel & Supermarket',
          license: 'FSSAI Grade A Certified (FSSAI-2026-99182)',
          mealsDonated: '2,400 Portions',
          impactScore: '94% AI Safety',
          weightSaved: '1,200 lbs',
          taxSaved: '$14,200 Tax Credit',
        };
      case 'ngo':
        return {
          title: 'Verified Relief Organization',
          emoji: '🏛️',
          badgeLabel: 'VERIFIED NGO LEAD 🤝',
          subSector: 'Homeless Shelter & Soup Kitchen',
          license: '80G Tax Exempt (TX-9948102)',
          mealsDonated: '35,500 Portions Served',
          impactScore: '99.2% Claim Speed',
          weightSaved: '18,500 lbs Received',
          taxSaved: '500 Daily Capacity',
        };
      case 'volunteer':
        return {
          title: 'Rescue Dispatch Driver',
          emoji: '🚚',
          badgeLabel: 'SILVER RESCUER 🛵',
          subSector: 'Two-Wheeler & Express Van',
          license: 'Verified Driver License (DL-992019283)',
          mealsDonated: '1,850 Rescues',
          impactScore: '4.9 ⭐ Rating',
          weightSaved: '890 kg Transported',
          taxSaved: '142 Trips Completed',
        };
      default:
        return {
          title: 'System Chief Auditor',
          emoji: '🛡️',
          badgeLabel: 'SUPER ADMIN AUDITOR 👑',
          subSector: 'Municipal Food Safety Bureau',
          license: 'Govt Inspector Badge (INSP-GOVT-88)',
          mealsDonated: '142,000 Audited',
          impactScore: '100% Security',
          weightSaved: '48.5 Tons Monitored',
          taxSaved: '12 Inspectors Lead',
        };
    }
  };

  const details = getRoleDetails();

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Card variant="glass" style={{ alignItems: 'center', paddingVertical: 20 }}>
        <View style={[styles.avatarGlow, { backgroundColor: colors.surfaceContainerHigh, borderColor: colors.primary }]}>
          {user?.avatarUrl || user?.profileImageUrl ? (
            <Image source={{ uri: user.avatarUrl || user.profileImageUrl }} style={styles.profileAvatarImg} resizeMode="cover" />
          ) : (
            <Text style={{ fontSize: 48 }}>{details.emoji}</Text>
          )}
        </View>
        <Text style={[styles.nameTextCenter, { color: colors.onSurface }]}>{user?.name || 'Metro Fresh Market'}</Text>
        <Badge label={details.badgeLabel} type="ai" style={{ marginTop: 6 }} />
        <Text style={[styles.emailText, { color: colors.onSurfaceVariant }]}>{user?.email}</Text>
        <Text style={[styles.subSectorText, { color: colors.secondary }]}>Sector: {details.subSector}</Text>

        <Button
          title="Edit Profile Details"
          variant="outline"
          size="sm"
          onPress={() => setShowEditModal(true)}
          style={{ marginTop: 12 }}
        />
      </Card>

      <Card variant="container" style={{ marginTop: 12 }}>
        <Text style={[styles.sectionHeader, { color: colors.onSurface }]}>Sector Profile Options ⚙️</Text>

        <TouchableOpacity style={styles.actionRow} onPress={() => navigation.navigate('QRScanner')}>
          <View style={styles.actionLeft}>
            <QrCode size={18} color={colors.primary} />
            <Text style={[styles.actionText, { color: colors.onSurface }]}>Digital Sector Pass & QR Token</Text>
          </View>
          <ChevronRight size={18} color={colors.onSurfaceVariant} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionRow} onPress={() => navigation.navigate('Certificates')}>
          <View style={styles.actionLeft}>
            <FileText size={18} color={colors.secondary} />
            <Text style={[styles.actionText, { color: colors.onSurface }]}>Tax Exemption & Safety Certificates</Text>
          </View>
          <ChevronRight size={18} color={colors.onSurfaceVariant} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionRow} onPress={() => navigation.navigate('Settings')}>
          <View style={styles.actionLeft}>
            <SettingsIcon size={18} color={colors.onSurface} />
            <Text style={[styles.actionText, { color: colors.onSurface }]}>System & Sector Settings</Text>
          </View>
          <ChevronRight size={18} color={colors.onSurfaceVariant} />
        </TouchableOpacity>

        <Button
          title="Sign Out of Profile 🚪"
          variant="danger"
          icon={<LogOut size={16} color={colors.onErrorContainer} />}
          onPress={() => setShowLogoutDialog(true)}
          style={{ marginTop: 16 }}
        />
      </Card>

      <EditProfileModal visible={showEditModal} onClose={() => setShowEditModal(false)} />

      <ConfirmDialogModal
        visible={showLogoutDialog}
        onClose={() => setShowLogoutDialog(false)}
        onConfirm={async () => {
          await logout();
          navigation.replace('Login');
        }}
        title="Sign Out of Account?"
        message="Are you sure you want to sign out of your FoodLink AI profile?"
        confirmText="Sign Out"
      />
    </ScrollView>
  );
};

export const SettingsScreen = ({ navigation }: any) => {
  const { colors, isDarkMode, toggleTheme } = useTheme();
  const { deleteAccount } = useAuth();
  const [biometricPin, setBiometricPin] = useState(true);
  const [surplusAlerts, setSurplusAlerts] = useState(true);
  const [hapticFeedback, setHapticFeedback] = useState(true);
  const [dataSharing, setDataSharing] = useState(true);
  const [publicLeaderboard, setPublicLeaderboard] = useState(true);

  const [selectedLanguage, setSelectedLanguage] = useState<DropdownOption>(LANGUAGES[0]);
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [cacheCleared, setCacheCleared] = useState(false);

  const handleClearCache = () => {
    setCacheCleared(true);
    setTimeout(() => setCacheCleared(false), 2000);
  };

  const handleDeleteAccount = async () => {
    await deleteAccount();
    navigation.replace('Onboarding');
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Card variant="glass">
        <Badge label="SYSTEM & SECTOR PREFERENCES ⚙️" type="info" />
        <Text style={[styles.title, { color: colors.onSurface }]}>Settings Dashboard</Text>
        <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>Customize app aesthetics and sector dispatch rules</Text>
      </Card>

      {/* Category 1: Appearance & UI */}
      <Card variant="container" style={styles.sectionCard}>
        <Text style={[styles.categoryTitle, { color: colors.secondary }]}>🎨 Appearance & Interface</Text>

        <View style={styles.settingRow}>
          <View>
            <Text style={[styles.settingLabel, { color: colors.onSurface }]}>Dark Theme Mode 🌙</Text>
            <Text style={[styles.settingSub, { color: colors.onSurfaceVariant }]}>Futuristic high-contrast dark aesthetic</Text>
          </View>
          <Switch value={isDarkMode} onValueChange={toggleTheme} trackColor={{ false: '#3d4a3d', true: colors.primary }} />
        </View>

        <View style={styles.settingRow}>
          <View>
            <Text style={[styles.settingLabel, { color: colors.onSurface }]}>Haptic Touch & Vibration 📳</Text>
            <Text style={[styles.settingSub, { color: colors.onSurfaceVariant }]}>Vibrate on scan & dispatch confirm</Text>
          </View>
          <Switch value={hapticFeedback} onValueChange={setHapticFeedback} trackColor={{ false: '#3d4a3d', true: colors.primary }} />
        </View>
      </Card>

      {/* Category 2: Account & Security */}
      <Card variant="container" style={styles.sectionCard}>
        <Text style={[styles.categoryTitle, { color: colors.secondary }]}>🛡️ Account Security & Language</Text>

        <View style={styles.settingRow}>
          <View>
            <Text style={[styles.settingLabel, { color: colors.onSurface }]}>Biometric Sign-in / FaceID 👆</Text>
            <Text style={[styles.settingSub, { color: colors.onSurfaceVariant }]}>Fast unlock using fingerprint or FaceID</Text>
          </View>
          <Switch value={biometricPin} onValueChange={setBiometricPin} trackColor={{ false: '#3d4a3d', true: colors.primary }} />
        </View>

        <TouchableOpacity style={styles.settingClickRow} onPress={() => setShowLanguageModal(true)}>
          <View>
            <Text style={[styles.settingLabel, { color: colors.onSurface }]}>App Language 🌐</Text>
            <Text style={[styles.settingSub, { color: colors.onSurfaceVariant }]}>{selectedLanguage.label}</Text>
          </View>
          <ChevronRight size={18} color={colors.onSurfaceVariant} />
        </TouchableOpacity>
      </Card>

      {/* Category 3: Storage, Help & Delete Account */}
      <Card variant="container" style={styles.sectionCard}>
        <Text style={[styles.categoryTitle, { color: colors.secondary }]}>📱 Storage & Support</Text>

        <TouchableOpacity style={styles.settingClickRow} onPress={handleClearCache}>
          <View>
            <Text style={[styles.settingLabel, { color: colors.onSurface }]}>Clear Cached Offline Data 🗑️</Text>
            <Text style={[styles.settingSub, { color: colors.onSurfaceVariant }]}>Frees 45 MB local storage</Text>
          </View>
          <Badge label={cacheCleared ? 'CLEARED ✓' : 'CLEAR 🧹'} type={cacheCleared ? 'success' : 'neutral'} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingClickRow} onPress={() => navigation.navigate('HelpCenter')}>
          <View>
            <Text style={[styles.settingLabel, { color: colors.onSurface }]}>Help & Support Center ❓</Text>
            <Text style={[styles.settingSub, { color: colors.onSurfaceVariant }]}>Emergency food helpline & FAQs</Text>
          </View>
          <ChevronRight size={18} color={colors.onSurfaceVariant} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingClickRow} onPress={() => navigation.navigate('About')}>
          <View>
            <Text style={[styles.settingLabel, { color: colors.onSurface }]}>About FoodLink AI 🍲</Text>
            <Text style={[styles.settingSub, { color: colors.onSurfaceVariant }]}>Version 2.4.1 (Build 8902)</Text>
          </View>
          <ChevronRight size={18} color={colors.onSurfaceVariant} />
        </TouchableOpacity>

        <Button
          title="Delete Account Permanently"
          variant="danger"
          icon={<Trash2 size={14} color={colors.onErrorContainer} />}
          onPress={() => setShowDeleteDialog(true)}
          style={{ marginTop: 16 }}
        />
      </Card>

      <DropdownPickerModal
        visible={showLanguageModal}
        onClose={() => setShowLanguageModal(false)}
        title="Select Application Language"
        options={LANGUAGES}
        selectedValue={selectedLanguage.id}
        onSelect={(opt) => setSelectedLanguage(opt)}
      />

      <ConfirmDialogModal
        visible={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        onConfirm={handleDeleteAccount}
        title="Delete Account Permanently?"
        message="This action is irreversible. All stored certificates, impact scores, and listing history will be deleted."
        confirmText="Permanently Delete"
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingTop: 20, paddingBottom: 40 },
  title: { fontSize: 24, fontWeight: '800', marginTop: 4 },
  subtitle: { fontSize: 13, marginTop: 4 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rankText: { fontSize: 18, fontWeight: '900' },
  nameText: { fontSize: 15, fontWeight: '700', marginTop: 2 },
  nameTextCenter: { fontSize: 22, fontWeight: '800', marginTop: 8 },
  scoreText: { fontSize: 12, marginTop: 2 },
  descText: { fontSize: 12, marginTop: 4 },
  emailText: { fontSize: 12, marginTop: 2 },
  subSectorText: { fontSize: 11, fontWeight: '600', marginTop: 4 },
  sectionHeader: { fontSize: 15, fontWeight: '700', marginBottom: 8 },
  metricLine: { fontSize: 13, marginVertical: 4 },
  settingLabel: { fontSize: 14, fontWeight: '600' },
  settingSub: { fontSize: 11, marginTop: 2 },
  avatarGlow: { width: 88, height: 88, borderRadius: 44, borderWidth: 2, justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
  profileAvatarImg: { width: '100%', height: '100%' },
  actionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.06)' },
  actionLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  actionText: { fontSize: 13, fontWeight: '600' },
  sectionCard: { marginTop: 8 },
  categoryTitle: { fontSize: 13, fontWeight: '700', marginBottom: 8 },
  settingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.06)' },
  settingClickRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.06)' },
  chipRow: { flexDirection: 'row', gap: 6 },
  filterChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, borderWidth: 1 },
});
