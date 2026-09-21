import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, ViewStyle, TextStyle } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { SPACING, RADIUS } from '../../theme/theme';

export interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'tonal' | 'outline' | 'ai' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  icon?: React.ReactNode;
  accessibilityLabel?: string;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled = false,
  style,
  textStyle,
  icon,
  accessibilityLabel,
}) => {
  const { colors } = useTheme();

  const getVariantStyles = () => {
    switch (variant) {
      case 'primary':
        return { bg: colors.primary, text: colors.onPrimary, border: 'transparent' };
      case 'secondary':
        return { bg: colors.secondary, text: colors.onSecondary, border: 'transparent' };
      case 'tonal':
        return { bg: colors.surfaceContainerHigh, text: colors.primary, border: 'transparent' };
      case 'outline':
        return { bg: 'transparent', text: colors.onSurface, border: colors.outline };
      case 'ai':
        return { bg: colors.primaryContainer, text: colors.onPrimaryContainer, border: colors.primaryFixed };
      case 'danger':
        return { bg: colors.errorContainer, text: colors.onErrorContainer, border: 'transparent' };
      case 'ghost':
        return { bg: 'transparent', text: colors.primary, border: 'transparent' };
      default:
        return { bg: colors.primary, text: colors.onPrimary, border: 'transparent' };
    }
  };

  const getSizePadding = () => {
    switch (size) {
      case 'sm':
        return { py: 8, px: 12, fontSize: 12 };
      case 'lg':
        return { py: 16, px: 24, fontSize: 16 };
      default:
        return { py: 12, px: 16, fontSize: 14 };
    }
  };

  const v = getVariantStyles();
  const s = getSizePadding();

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      disabled={disabled || isLoading}
      accessible={true}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
      accessibilityState={{ disabled: disabled || isLoading }}
      style={[
        styles.base,
        {
          backgroundColor: v.bg,
          borderColor: v.border,
          borderWidth: v.border !== 'transparent' ? 1 : 0,
          paddingVertical: s.py,
          paddingHorizontal: s.px,
          opacity: disabled ? 0.5 : 1,
        },
        style,
      ]}
    >
      {isLoading ? (
        <ActivityIndicator color={v.text} size="small" />
      ) : (
        <>
          {icon}
          <Text style={[styles.text, { color: v.text, fontSize: s.fontSize }, icon ? { marginLeft: 8 } : null, textStyle]}>
            {title}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  base: {
    borderRadius: RADIUS.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
  },
  text: {
    fontWeight: '700',
    textAlign: 'center',
    flexShrink: 1,
  },
});
