import React from 'react';
import { View, Text, StyleSheet, ScrollView, Linking } from 'react-native';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { useTheme } from '../../context/ThemeContext';
import { Phone, HelpCircle } from 'lucide-react-native';

export const HelpCenterScreen = ({ navigation }: any) => {
  const { colors } = useTheme();

  const handleCallHelpline = () => {
    Linking.openURL('tel:18005553663');
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Card variant="glass">
        <Badge label="24/7 SUPPORT" type="info" />
        <Text style={[styles.title, { color: colors.onSurface }]}>Help & Support Center</Text>
        <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>Frequently asked questions & emergency food rescue helpline</Text>
      </Card>

      <Card variant="container" style={{ marginTop: 16 }}>
        <Text style={[styles.faqTitle, { color: colors.onSurface }]}>Q: How does Gemini AI assess food safety?</Text>
        <Text style={[styles.faqBody, { color: colors.onSurfaceVariant }]}>
          Gemini Vision analyzes thermal holding indicators, visual freshness, packaging seals, and storage duration to generate a 0-100 safety score.
        </Text>

        <Text style={[styles.faqTitle, { color: colors.onSurface, marginTop: 16 }]}>Q: How are volunteers dispatched?</Text>
        <Text style={[styles.faqBody, { color: colors.onSurfaceVariant }]}>
          When an NGO claims a surplus listing, FoodLink AI automatically alerts registered drivers operating within a 5 km radius.
        </Text>

        <Text style={[styles.faqTitle, { color: colors.onSurface, marginTop: 16 }]}>Q: Are donations tax-deductible?</Text>
        <Text style={[styles.faqBody, { color: colors.onSurfaceVariant }]}>
          Yes! All completed food transfers generate a 80G / 501(c)(3) tax exemption receipt downloadable directly in the app.
        </Text>

        <Button
          title="Call Emergency Rescue Dispatch Helpline"
          variant="secondary"
          icon={<Phone size={16} color={colors.onSecondary} />}
          onPress={handleCallHelpline}
          style={{ marginTop: 24 }}
        />
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingTop: 20 },
  title: { fontSize: 24, fontWeight: '800', marginTop: 4 },
  subtitle: { fontSize: 13, marginTop: 4 },
  faqTitle: { fontSize: 15, fontWeight: '700' },
  faqBody: { fontSize: 13, marginTop: 4, lineHeight: 18 },
});
