import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';

export const SplashScreen = ({ navigation }: any) => {
  const { colors } = useTheme();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigation.replace('Onboarding');
    }, 3000);

    return () => clearTimeout(timer);
  }, [navigation]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        <View style={[styles.logoCircle, { backgroundColor: colors.surfaceContainerHigh, borderColor: colors.primaryFixed }]}>
          <Text style={styles.logoEmoji}>🍲</Text>
        </View>
        <Text style={[styles.title, { color: colors.onSurface }]}>ResQMeal</Text>
        <Badge label="AI-POWERED SURPLUS RESCUE" type="ai" style={{ marginTop: 8 }} />
        <Text style={[styles.tagline, { color: colors.onSurfaceVariant }]}>"No Meal Wasted. No One Hungry."</Text>
      </View>

      <View style={styles.btnRow}>
        <Button
          title="Skip"
          variant="ghost"
          size="sm"
          onPress={() => navigation.replace('Login')}
        />
        <Button
          title="Get Started"
          variant="primary"
          size="md"
          onPress={() => navigation.replace('Onboarding')}
        />
      </View>

      <Text style={[styles.footerText, { color: colors.outline }]}>Powered by Gemini AI & Firebase</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  content: {
    alignItems: 'center',
  },
  logoCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    marginBottom: 16,
  },
  logoEmoji: {
    fontSize: 48,
  },
  title: {
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  tagline: {
    fontSize: 14,
    fontStyle: 'italic',
    marginTop: 16,
    textAlign: 'center',
  },
  btnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 32,
  },
  footerText: {
    position: 'absolute',
    bottom: 24,
    fontSize: 12,
  },
});
