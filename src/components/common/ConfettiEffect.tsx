import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');
const CONFETTI_ITEMS = ['🎉', '✨', '🌟', '🥳', '🥬', '🍲', '🥇', '⚡'];

export const ConfettiEffect: React.FC<{ visible: boolean }> = ({ visible }) => {
  const anims = useRef(
    Array.from({ length: 16 }).map(() => ({
      y: new Animated.Value(-50),
      x: Math.random() * (width - 40),
      emoji: CONFETTI_ITEMS[Math.floor(Math.random() * CONFETTI_ITEMS.length)],
    }))
  ).current;

  useEffect(() => {
    if (visible) {
      const animations = anims.map((item) =>
        Animated.timing(item.y, {
          toValue: 500 + Math.random() * 200,
          duration: 2000 + Math.random() * 1500,
          useNativeDriver: true,
        })
      );
      Animated.parallel(animations).start();
    }
  }, [visible]);

  if (!visible) return null;

  return (
    <View style={styles.container} pointerEvents="none">
      {anims.map((item, index) => (
        <Animated.Text
          key={index}
          style={[
            styles.emoji,
            {
              left: item.x,
              transform: [{ translateY: item.y }],
            },
          ]}
        >
          {item.emoji}
        </Animated.Text>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFill,
    zIndex: 9999,
    overflow: 'hidden',
  },
  emoji: {
    position: 'absolute',
    fontSize: 24,
  },
});
