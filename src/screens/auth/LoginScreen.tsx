import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Badge } from '../../components/common/Badge';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { authValidation } from '../../utils/authValidation';

export const LoginScreen = ({ navigation }: any) => {
  const { colors } = useTheme();
  const { login, isLoading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = async () => {
    const normalizedEmail = authValidation.normalizeEmail(email);

    if (!authValidation.validateEmail(normalizedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setError('');

    try {
      // Real Firebase Authentication against credentials
      const authenticatedUser = await login(normalizedEmail, password);

      // Role is determined strictly by the user's Firestore profile
      if (authenticatedUser.role === 'donor') navigation.replace('DonorTabs');
      else if (authenticatedUser.role === 'ngo') navigation.replace('NGOTabs');
      else if (authenticatedUser.role === 'volunteer') navigation.replace('VolunteerTabs');
      else if (authenticatedUser.role === 'admin') navigation.replace('AdminTabs');
    } catch (err: any) {
      // Map raw Firebase Auth error to user-friendly message & remain on Login screen
      const friendlyMsg = authValidation.getFirebaseErrorMessage(err);
      setError(friendlyMsg);
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Card variant="glass">
        <Badge label="AUTHENTICATION" type="ai" />
        <Text style={[styles.title, { color: colors.onSurface }]}>Sign In to ResQMeal</Text>
        <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>
          Enter your registered email and password to access your dashboard.
        </Text>
      </Card>

      <Card variant="container" style={styles.form}>
        <Input
          label="Email Address"
          placeholder="your.email@domain.com"
          value={email}
          onChangeText={(text) => {
            setEmail(text);
            setError('');
          }}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          error={error}
        />
        <Input
          label="Password"
          placeholder="••••••••••••"
          value={password}
          onChangeText={(text) => {
            setPassword(text);
            setError('');
          }}
          secureTextEntry
        />

        <TouchableOpacity onPress={() => navigation.navigate('ForgotPassword')}>
          <Text style={[styles.forgotText, { color: colors.primary }]}>Forgot Password?</Text>
        </TouchableOpacity>

        <Button
          title="Sign In"
          variant="primary"
          onPress={handleLogin}
          isLoading={isLoading}
          style={{ marginTop: 16 }}
        />
      </Card>

      <View style={styles.registrationLinks}>
        <Text style={[styles.regHeader, { color: colors.onSurfaceVariant }]}>Don't have an account yet? Register as:</Text>

        <View style={styles.roleLinkRow}>
          <TouchableOpacity onPress={() => navigation.navigate('DonorRegistration')} style={styles.roleChip}>
            <Text style={[styles.roleChipText, { color: colors.primary }]}>🏪 Donor</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate('NGORegistration')} style={styles.roleChip}>
            <Text style={[styles.roleChipText, { color: colors.primary }]}>🏠 NGO</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate('VolunteerRegistration')} style={styles.roleChip}>
            <Text style={[styles.roleChipText, { color: colors.primary }]}>🚚 Volunteer</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingTop: 20 },
  title: { fontSize: 24, fontWeight: '800', marginTop: 6 },
  subtitle: { fontSize: 13, marginTop: 4 },
  form: { marginVertical: 14 },
  forgotText: { fontSize: 12, fontWeight: '600', textAlign: 'right', marginTop: 4 },
  registrationLinks: { marginTop: 12, alignItems: 'center' },
  regHeader: { fontSize: 12, fontWeight: '600', marginBottom: 10, textAlign: 'center' },
  roleLinkRow: { flexDirection: 'row', gap: 10, flexWrap: 'wrap', justifyContent: 'center' },
  roleChip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: '#0284C7' },
  roleChipText: { fontSize: 12, fontWeight: '700' },
});
