import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { SPACING, RADIUS } from '../../theme/theme';

export interface CardProps {
  children: React.ReactNode;
  variant?: 'surface' | 'container' | 'high' | 'glass';
  style?: ViewStyle;
}

export const Card: React.FC<CardProps> = ({ children, variant = 'surface', style }) => {
  const { colors } = useTheme();

  const getVariantStyles = () => {
    switch (variant) {
      case 'surface':
        return {
          bg: colors.surfaceContainerLow,
          border: colors.outlineVariant,
        };
      case 'container':
        return {
          bg: colors.surfaceContainer,
          border: colors.outlineVariant,
        };
      case 'high':
        return {
          bg: colors.surfaceContainerHigh,
          border: colors.outline,
        };
      case 'glass':
        return {
          bg: colors.glassBg,
          border: colors.glassBorder,
        };
      default:
        return {
          bg: colors.surfaceContainerLow,
          border: colors.outlineVariant,
        };
    }
  };

  const v = getVariantStyles();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: v.bg,
          borderColor: v.border,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    padding: SPACING.md,
    marginVertical: SPACING.xs,
    width: '100%',
    maxWidth: '100%',
  },
});
