import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { useTheme } from '../../context/ThemeContext';

export const PrivacyPolicyScreen = ({ navigation }: any) => {
  const { colors } = useTheme();
  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Card variant="glass">
        <Badge label="LEGAL & PRIVACY" type="neutral" />
        <Text style={[styles.title, { color: colors.onSurface }]}>Privacy Policy</Text>
        <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>Effective Date: August 2026</Text>
      </Card>

      <Card variant="container" style={{ marginTop: 16 }}>
        <Text style={[styles.sectionHeader, { color: colors.onSurface }]}>Data Encryption & Protection</Text>
        <Text style={[styles.bodyText, { color: colors.onSurfaceVariant }]}>
          FoodLink AI encrypts all location coordinates, contact phone numbers, and organizational documents using SSL/TLS encryption. Your data is stored securely in compliance with international privacy laws.
        </Text>
      </Card>
    </ScrollView>
  );
};

export const TermsScreen = ({ navigation }: any) => {
  const { colors } = useTheme();
  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Card variant="glass">
        <Badge label="COMPLIANCE" type="neutral" />
        <Text style={[styles.title, { color: colors.onSurface }]}>Terms & Conditions</Text>
        <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>Food Safety & Good Samaritan Protection</Text>
      </Card>

      <Card variant="container" style={{ marginTop: 16 }}>
        <Text style={[styles.sectionHeader, { color: colors.onSurface }]}>Food Safety Liability Waiver</Text>
        <Text style={[styles.bodyText, { color: colors.onSurfaceVariant }]}>
          Donors and receiving NGOs agree to adhere to Good Samaritan Food Donation Laws. Donors certify that all listed food was handled in compliance with local health regulations.
        </Text>
      </Card>
    </ScrollView>
  );
};

export const AboutScreen = ({ navigation }: any) => {
  const { colors } = useTheme();
  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Card variant="glass" style={{ alignItems: 'center' }}>
        <Text style={{ fontSize: 44 }}>🍲</Text>
        <Text style={[styles.titleCenter, { color: colors.onSurface }]}>FoodLink AI</Text>
        <Badge label="v1.0.0 PRODUCTION READY" type="ai" style={{ marginTop: 6 }} />
        <Text style={[styles.tagline, { color: colors.onSurfaceVariant }]}>"No Meal Wasted. No One Hungry."</Text>
      </Card>

      <Card variant="container" style={{ marginTop: 16 }}>
        <Text style={[styles.sectionHeader, { color: colors.onSurface }]}>Our Mission</Text>
        <Text style={[styles.bodyText, { color: colors.onSurfaceVariant }]}>
          FoodLink AI leverages cutting-edge Gemini Vision AI and real-time dispatch logistics to bridge the gap between commercial food surplus and vulnerable communities.
        </Text>
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingTop: 20 },
  title: { fontSize: 24, fontWeight: '800', marginTop: 4 },
  titleCenter: { fontSize: 26, fontWeight: '800', marginTop: 4 },
  subtitle: { fontSize: 13, marginTop: 4 },
  tagline: { fontSize: 13, fontStyle: 'italic', marginTop: 8 },
  sectionHeader: { fontSize: 16, fontWeight: '700', marginBottom: 8 },
  bodyText: { fontSize: 13, lineHeight: 18 },
});
