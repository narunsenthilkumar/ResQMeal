import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types';
import { ChevronRight, ArrowRight } from 'lucide-react-native';

const SLIDES = [
  {
    step: 1,
    title: 'End Waste. Eliminate Hunger.',
    subtitle: 'Real-time Gemini AI matching connecting surplus food suppliers, NGOs, and dispatch volunteers instantly.',
    badge: 'ECOSYSTEM MATCHER 🤖',
  },
  {
    step: 2,
    title: 'Gemini AI Safety Audit',
    subtitle: 'Computer vision verifies thermal holding times, freshness ratings, and allergen classifications automatically.',
    badge: 'AI VISION SAFETY 👁️',
  },
  {
    step: 3,
    title: 'Turn-by-Turn Rescue Fleet',
    subtitle: 'GPS navigation routes dispatch drivers with zero-delay QR security verification tokens.',
    badge: 'SMART DISPATCH 🚚',
  },
];

export const OnboardingScreen = ({ navigation }: any) => {
  const { colors } = useTheme();
  const { switchRole } = useAuth();
  const [currentSlide, setCurrentSlide] = useState(0);

  const handleNextSlide = () => {
    if (currentSlide < SLIDES.length - 1) {
      setCurrentSlide(currentSlide + 1);
    } else {
      navigation.navigate('Login');
    }
  };

  const handleSelectRole = (role: UserRole) => {
    switchRole(role);
    if (role === 'admin') {
      navigation.navigate('AdminLogin');
    } else {
      navigation.navigate('Login');
    }
  };

  const slide = SLIDES[currentSlide];

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      {/* Onboarding Carousel Header Card */}
      <Card variant="glass" style={styles.heroCard}>
        <View style={styles.rowBetween}>
          <Badge label={slide.badge} type="ai" />
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={[styles.skipText, { color: colors.secondary }]}>Skip →</Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.heroTitle, { color: colors.onSurface }]}>{slide.title}</Text>
        <Text style={[styles.heroSubtitle, { color: colors.onSurfaceVariant }]}>{slide.subtitle}</Text>

        {/* Carousel Indicators */}
        <View style={styles.dotsRow}>
          {SLIDES.map((_, idx) => (
            <TouchableOpacity
              key={idx}
              onPress={() => setCurrentSlide(idx)}
              style={[
                styles.dot,
                { backgroundColor: idx === currentSlide ? colors.primary : colors.outlineVariant },
              ]}
            />
          ))}
        </View>

        <View style={styles.carouselBtnRow}>
          <Button
            title={currentSlide === SLIDES.length - 1 ? 'Get Started 🎉' : 'Next Step →'}
            variant="primary"
            onPress={handleNextSlide}
            style={{ flex: 1 }}
          />
        </View>
      </Card>

      <Text style={[styles.sectionHeader, { color: colors.onSurface }]}>Select Your Ecosystem Role</Text>

      <TouchableOpacity activeOpacity={0.85} onPress={() => handleSelectRole('donor')}>
        <Card variant="container" style={styles.roleCard}>
          <Text style={styles.roleEmoji}>🏬</Text>
          <View style={styles.roleTextCol}>
            <Text style={[styles.roleTitle, { color: colors.onSurface }]}>Food Donor</Text>
            <Text style={[styles.roleDesc, { color: colors.onSurfaceVariant }]}>Restaurants, Supermarkets, Hotels & Households listing surplus food</Text>
          </View>
          <ChevronRight size={20} color={colors.primary} />
        </Card>
      </TouchableOpacity>

      <TouchableOpacity activeOpacity={0.85} onPress={() => handleSelectRole('ngo')}>
        <Card variant="container" style={styles.roleCard}>
          <Text style={styles.roleEmoji}>🤝</Text>
          <View style={styles.roleTextCol}>
            <Text style={[styles.roleTitle, { color: colors.onSurface }]}>NGO & Shelter</Text>
            <Text style={[styles.roleDesc, { color: colors.onSurfaceVariant }]}>Verified relief organizations claiming meals for beneficiaries</Text>
          </View>
          <ChevronRight size={20} color={colors.primary} />
        </Card>
      </TouchableOpacity>

      <TouchableOpacity activeOpacity={0.85} onPress={() => handleSelectRole('volunteer')}>
        <Card variant="container" style={styles.roleCard}>
          <Text style={styles.roleEmoji}>🚚</Text>
          <View style={styles.roleTextCol}>
            <Text style={[styles.roleTitle, { color: colors.onSurface }]}>Rescue Volunteer</Text>
            <Text style={[styles.roleDesc, { color: colors.onSurfaceVariant }]}>Dispatch drivers picking up & delivering food safely</Text>
          </View>
          <ChevronRight size={20} color={colors.primary} />
        </Card>
      </TouchableOpacity>

      <TouchableOpacity activeOpacity={0.85} onPress={() => handleSelectRole('admin')}>
        <Card variant="surface" style={styles.roleCard}>
          <Text style={styles.roleEmoji}>🛡️</Text>
          <View style={styles.roleTextCol}>
            <Text style={[styles.roleTitle, { color: colors.onSurface }]}>System Administrator</Text>
            <Text style={[styles.roleDesc, { color: colors.onSurfaceVariant }]}>Audit verifications, heatmap analytics & user management</Text>
          </View>
          <ChevronRight size={20} color={colors.primary} />
        </Card>
      </TouchableOpacity>

      <Button
        title="Direct Sign In to Account"
        variant="tonal"
        onPress={() => navigation.navigate('Login')}
        style={{ marginTop: 16, marginBottom: 24 }}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingTop: 24 },
  heroCard: { marginBottom: 16 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  skipText: { fontSize: 13, fontWeight: '700' },
  heroTitle: { fontSize: 24, fontWeight: '800', marginTop: 12 },
  heroSubtitle: { fontSize: 13, marginTop: 6, lineHeight: 20 },
  dotsRow: { flexDirection: 'row', gap: 6, marginVertical: 14 },
  dot: { width: 24, height: 4, borderRadius: 2 },
  carouselBtnRow: { flexDirection: 'row', marginTop: 4 },
  sectionHeader: { fontSize: 16, fontWeight: '700', marginVertical: 12 },
  roleCard: { flexDirection: 'row', alignItems: 'center', padding: 16 },
  roleEmoji: { fontSize: 32, marginRight: 16 },
  roleTextCol: { flex: 1 },
  roleTitle: { fontSize: 16, fontWeight: '700' },
  roleDesc: { fontSize: 12, marginTop: 2 },
});
