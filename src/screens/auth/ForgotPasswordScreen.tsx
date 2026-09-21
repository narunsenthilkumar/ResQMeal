import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Badge } from '../../components/common/Badge';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { authValidation } from '../../utils/authValidation';

export const ForgotPasswordScreen = ({ navigation }: any) => {
  const { colors } = useTheme();
  const { sendPasswordReset, isLoading } = useAuth();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleReset = async () => {
    const normalizedEmail = authValidation.normalizeEmail(email);

    if (!authValidation.validateEmail(normalizedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    setError('');

    try {
      await sendPasswordReset(normalizedEmail);
      setSent(true);
    } catch (err: any) {
      const friendlyMsg = authValidation.getFirebaseErrorMessage(err);
      setError(friendlyMsg);
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Card variant="glass">
        <Badge label="PASSWORD RECOVERY" type="info" />
        <Text style={[styles.title, { color: colors.onSurface }]}>Reset Password</Text>
        <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>
          Enter your registered email to receive a secure Firebase password reset link
        </Text>
      </Card>

      <Card variant="container" style={{ marginTop: 16 }}>
        {sent ? (
          <View style={{ alignItems: 'center', paddingVertical: 16 }}>
            <Badge label="EMAIL SENT 📧" type="success" />
            <Text style={[styles.sentTitle, { color: colors.onSurface }]}>Check Your Inbox</Text>
            <Text style={[styles.sentSubtitle, { color: colors.onSurfaceVariant }]}>
              If an account exists for {email}, a password reset email has been sent. Follow the instructions in the email to set a new password.
            </Text>
            <Button
              title="Back to Sign In"
              variant="primary"
              onPress={() => navigation.navigate('Login')}
              style={{ marginTop: 16, width: '100%' }}
            />
          </View>
        ) : (
          <>
            {error ? (
              <View style={[styles.errorBox, { backgroundColor: colors.errorContainer }]}>
                <Text style={[styles.errorText, { color: colors.onErrorContainer }]}>{error}</Text>
              </View>
            ) : null}

            <Input
              label="Registered Email Address"
              placeholder="e.g. name@organization.org"
              value={email}
              onChangeText={(val) => { setEmail(val); setError(''); }}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <Button
              title="Send Password Reset Email"
              variant="primary"
              onPress={handleReset}
              isLoading={isLoading}
              style={{ marginTop: 16 }}
            />
          </>
        )}
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingTop: 20 },
  title: { fontSize: 24, fontWeight: '800', marginTop: 4 },
  subtitle: { fontSize: 13, marginTop: 4 },
  errorBox: { padding: 10, borderRadius: 8, marginBottom: 12 },
  errorText: { fontSize: 12, fontWeight: '700' },
  sentTitle: { fontSize: 18, fontWeight: '700', marginTop: 12 },
  sentSubtitle: { fontSize: 13, textAlign: 'center', marginTop: 6, lineHeight: 18 },
});
