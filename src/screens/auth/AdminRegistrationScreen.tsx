import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { useTheme } from '../../context/ThemeContext';

export const AdminRegistrationScreen = ({ navigation }: any) => {
  const { colors } = useTheme();

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Card variant="glass">
        <Badge label="INSTITUTIONAL CLEARANCE 🛡️" type="ai" />
        <Text style={[styles.title, { color: colors.onSurface }]}>Admin Provisioning Info</Text>
        <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>
          Restricted administrative access and institutional compliance governance
        </Text>
      </Card>

      <Card variant="container" style={styles.card}>
        <Text style={[styles.noticeTitle, { color: colors.primary }]}>🔒 Restricted Admin Provisioning</Text>
        <Text style={[styles.noticeBody, { color: colors.onSurfaceVariant }]}>
          Administrator accounts grant operational oversight over live dispatch, user directories, and regulatory compliance.
        </Text>
        <Text style={[styles.noticeBody, { color: colors.onSurfaceVariant }]}>
          For security integrity, public self-registration of administrator accounts is restricted. Admin privileges must be provisioned securely via Firebase Console / Custom Claims by system directors.
        </Text>

        <Button
          title="Sign In with Admin Credentials 🛡️"
          variant="primary"
          onPress={() => navigation.navigate('AdminLogin')}
          style={{ marginTop: 20 }}
        />

        <TouchableOpacity onPress={() => navigation.navigate('Login')} style={{ marginTop: 14 }}>
          <Text style={[styles.backLink, { color: colors.onSurfaceVariant }]}>
            Return to Standard User Sign In
          </Text>
        </TouchableOpacity>
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingTop: 20 },
  title: { fontSize: 24, fontWeight: '800', marginTop: 4 },
  subtitle: { fontSize: 13, marginTop: 4 },
  card: { marginTop: 16, padding: 20 },
  noticeTitle: { fontSize: 16, fontWeight: '800', marginBottom: 8 },
  noticeBody: { fontSize: 13, lineHeight: 20, marginBottom: 10 },
  backLink: { fontSize: 13, fontWeight: '600', textAlign: 'center' },
});
