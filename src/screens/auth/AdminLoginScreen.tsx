import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Badge } from '../../components/common/Badge';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { authValidation } from '../../utils/authValidation';

export const AdminLoginScreen = ({ navigation }: any) => {
  const { colors } = useTheme();
  const { login, isLoading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleAdminLogin = async () => {
    const normalizedEmail = authValidation.normalizeEmail(email);

    if (!authValidation.validateEmail(normalizedEmail)) {
      setError('Please enter a valid admin email address.');
      return;
    }
    if (!password) {
      setError('Please enter your admin password.');
      return;
    }

    setError('');

    try {
      // Real Firebase Authentication
      const user = await login(normalizedEmail, password);

      // Verify Firestore Role is 'admin'
      if (user.role !== 'admin') {
        setError('Access Denied: Account does not have administrator privileges.');
        return;
      }

      navigation.replace('AdminTabs');
    } catch (err: any) {
      const friendlyMsg = authValidation.getFirebaseErrorMessage(err);
      setError(friendlyMsg);
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Card variant="glass">
        <Badge label="RESTRICTED ACCESS 🛡️" type="error" />
        <Text style={[styles.title, { color: colors.onSurface }]}>Admin Operations Portal</Text>
        <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>
          System oversight, NGO audit verification queue & live dispatch control
        </Text>
      </Card>

      <Card variant="container" style={styles.form}>
        {error ? (
          <View style={[styles.errorBox, { backgroundColor: colors.errorContainer }]}>
            <Text style={[styles.errorText, { color: colors.onErrorContainer }]}>{error}</Text>
          </View>
        ) : null}

        <Input
          label="Admin Email Address *"
          placeholder="admin@foodlink.ai"
          value={email}
          onChangeText={(val) => { setEmail(val); setError(''); }}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <Input
          label="Admin Password *"
          placeholder="••••••••••••"
          value={password}
          onChangeText={(val) => { setPassword(val); setError(''); }}
          secureTextEntry
        />

        <Button
          title="Authenticate Administrator 🛡️"
          variant="primary"
          onPress={handleAdminLogin}
          isLoading={isLoading}
          style={{ marginTop: 16 }}
        />

        <TouchableOpacity onPress={() => navigation.navigate('AdminRegistration')} style={{ marginTop: 14 }}>
          <Text style={[styles.linkText, { color: colors.primary }]}>
            Need admin access clearance info? Click here
          </Text>
        </TouchableOpacity>
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingTop: 20 },
  title: { fontSize: 24, fontWeight: '800', marginTop: 6 },
  subtitle: { fontSize: 13, marginTop: 4 },
  form: { marginTop: 16 },
  errorBox: { padding: 10, borderRadius: 8, marginBottom: 12 },
  errorText: { fontSize: 12, fontWeight: '700' },
  linkText: { fontSize: 12, fontWeight: '700', textAlign: 'center' },
});
