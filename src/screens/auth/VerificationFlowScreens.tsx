import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';

export const VerificationIntroScreen = ({ navigation }: any) => {
  const { colors } = useTheme();
  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Card variant="glass">
        <Badge label="NGO TRUST NETWORK" type="info" />
        <Text style={[styles.title, { color: colors.onSurface }]}>Verification Required</Text>
        <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>
          To maintain food safety compliance, all NGO partners are audited prior to claiming surplus food.
        </Text>
      </Card>
      <Button
        title="Start Verification Onboarding"
        variant="primary"
        onPress={() => navigation.navigate('NGORegistration')}
        style={{ marginTop: 16 }}
      />
    </ScrollView>
  );
};

export const VerificationPendingScreen = ({ navigation }: any) => {
  const { colors } = useTheme();
  const { sendVerificationEmail } = useAuth();
  const [resendCooldown, setResendCooldown] = useState<number>(0);
  const [resendStatus, setResendStatus] = useState<string>('');

  useEffect(() => {
    let interval: any = null;
    if (resendCooldown > 0) {
      interval = setInterval(() => {
        setResendCooldown((prev) => prev - 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [resendCooldown]);

  const handleResend = async () => {
    if (resendCooldown > 0) return;
    try {
      await sendVerificationEmail();
      setResendStatus('Verification email sent! Please check your inbox.');
      setResendCooldown(30);
    } catch (e: any) {
      setResendStatus('Could not resend email. Please try signing in.');
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Card variant="container" style={{ alignItems: 'center', paddingVertical: 24 }}>
        <Badge label="EMAIL VERIFICATION & AUDIT" type="warning" />
        <Text style={[styles.titleCenter, { color: colors.onSurface }]}>Account Created Successfully!</Text>
        <Text style={[styles.subtitleCenter, { color: colors.onSurfaceVariant }]}>
          Please check your email inbox and verify your email address before signing in. NGO tax documentation and compliance certificates are pending administrative audit.
        </Text>

        {resendStatus ? (
          <Text style={[styles.resendNotice, { color: colors.primary }]}>{resendStatus}</Text>
        ) : null}

        <Button
          title={resendCooldown > 0 ? `Resend Email (${resendCooldown}s)` : 'Resend Verification Email'}
          variant="outline"
          onPress={handleResend}
          disabled={resendCooldown > 0}
          style={{ marginTop: 20, width: '100%' }}
        />

        <Button
          title="Proceed to NGO Dashboard"
          variant="primary"
          onPress={() => navigation.replace('NGOTabs')}
          style={{ marginTop: 12, width: '100%' }}
        />
      </Card>
    </ScrollView>
  );
};

export const ApprovalConfirmedScreen = ({ navigation }: any) => {
  const { colors } = useTheme();
  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Card variant="glass" style={{ alignItems: 'center', paddingVertical: 24 }}>
        <Badge label="VERIFIED NGO STATUS" type="success" />
        <Text style={[styles.titleCenter, { color: colors.onSurface }]}>Welcome to FoodLink AI</Text>
        <Text style={[styles.subtitleCenter, { color: colors.onSurfaceVariant }]}>
          Your shelter account has been verified. You can now claim active surplus listings.
        </Text>
        <Button
          title="Explore Available Surplus"
          variant="primary"
          onPress={() => navigation.replace('NGOTabs')}
          style={{ marginTop: 24, width: '100%' }}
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
  titleCenter: { fontSize: 22, fontWeight: '800', textAlign: 'center', marginTop: 8 },
  subtitleCenter: { fontSize: 13, textAlign: 'center', marginTop: 6, lineHeight: 18 },
  resendNotice: { fontSize: 12, fontWeight: '700', textAlign: 'center', marginTop: 12 },
});
