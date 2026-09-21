import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { UserRole } from '../../types';

export interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { colors } = useTheme();

  if (isLoading) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.statusText, { color: colors.onSurface }]}>Authenticating session...</Text>
      </View>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: colors.background }]}>
        <Text style={[styles.title, { color: colors.error }]}>Authentication Required</Text>
        <Text style={[styles.subText, { color: colors.onSurfaceVariant }]}>
          Please sign in with your email and password to access this page.
        </Text>
      </View>
    );
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: colors.background }]}>
        <Text style={[styles.title, { color: colors.error }]}>Access Denied</Text>
        <Text style={[styles.subText, { color: colors.onSurfaceVariant }]}>
          Your account role ({user.role.toUpperCase()}) does not have permission to view this section.
        </Text>
      </View>
    );
  }

  return <>{children}</>;
};

const styles = StyleSheet.create({
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '700',
    marginTop: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: '900',
    marginBottom: 8,
  },
  subText: {
    fontSize: 13,
    textAlign: 'center',
    maxWidth: 320,
  },
});
