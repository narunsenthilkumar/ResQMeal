import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { RADIUS } from '../../theme/theme';

export interface BadgeProps {
  label: string;
  type?: 'success' | 'warning' | 'info' | 'error' | 'neutral' | 'ai';
  style?: ViewStyle;
}

export const Badge: React.FC<BadgeProps> = ({ label, type = 'neutral', style }) => {
  const { colors } = useTheme();

  const getTypeStyles = () => {
    switch (type) {
      case 'success':
        return { bg: colors.primaryContainer, text: colors.onPrimaryContainer, border: colors.primary };
      case 'warning':
        return { bg: colors.secondaryContainer, text: colors.onSecondaryContainer, border: colors.secondary };
      case 'info':
        return { bg: colors.tertiaryContainer, text: colors.onTertiaryContainer, border: colors.tertiary };
      case 'error':
        return { bg: colors.errorContainer, text: colors.onErrorContainer, border: colors.error };
      case 'ai':
        return { bg: colors.primaryContainer, text: colors.onPrimaryContainer, border: colors.primaryFixed };
      default:
        return { bg: colors.surfaceContainerHighest, text: colors.onSurfaceVariant, border: colors.outlineVariant };
    }
  };

  const t = getTypeStyles();

  return (
    <View style={[styles.badge, { backgroundColor: t.bg, borderColor: t.border }, style]}>
      <Text style={[styles.text, { color: t.text }]} numberOfLines={1} ellipsizeMode="tail">
        {label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    alignSelf: 'flex-start',
    flexShrink: 1,
  },
  text: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    flexShrink: 1,
  },
});
