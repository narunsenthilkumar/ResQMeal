import React, { useRef } from 'react';
import { TouchableOpacity, StyleSheet, Animated, Text } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { Sun, Moon } from 'lucide-react-native';

export const HeaderThemeToggle: React.FC = () => {
  const { isDarkMode, toggleTheme, colors } = useTheme();
  const rotateAnim = useRef(new Animated.Value(0)).current;

  const handlePress = () => {
    Animated.timing(rotateAnim, {
      toValue: isDarkMode ? 1 : 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
    toggleTheme();
  };

  const rotation = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={handlePress}
      accessible={true}
      accessibilityRole="button"
      accessibilityLabel={isDarkMode ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
      style={[
        styles.button,
        {
          backgroundColor: colors.surfaceContainerHigh,
          borderColor: colors.outlineVariant,
        },
      ]}
    >
      <Animated.View style={{ transform: [{ rotate: rotation }] }}>
        {isDarkMode ? (
          <Moon size={18} color={colors.primary} />
        ) : (
          <Sun size={18} color="#EAB308" />
        )}
      </Animated.View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    marginRight: 12,
  },
});
