import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { RADIUS, SPACING } from '../../theme/theme';

export interface AIFreshnessMeterProps {
  score: number; // 0 to 100
  grade: string;
}

export const AIFreshnessMeter: React.FC<AIFreshnessMeterProps> = ({ score, grade }) => {
  const { colors } = useTheme();

  const getScoreColor = () => {
    if (score >= 90) return colors.primary;
    if (score >= 75) return colors.secondary;
    return colors.error;
  };

  const scoreColor = getScoreColor();

  return (
    <View style={[styles.container, { backgroundColor: colors.surfaceContainerHighest, borderColor: colors.glassBorder }]}>
      <View style={styles.headerRow}>
        <Text style={[styles.title, { color: colors.onSurface }]}>AI Freshness Safety Index</Text>
        <Text style={[styles.scoreText, { color: scoreColor }]}>{score}/100</Text>
      </View>

      <View style={[styles.track, { backgroundColor: colors.surfaceContainerLow }]}>
        <View style={[styles.fill, { width: `${score}%`, backgroundColor: scoreColor }]} />
      </View>

      <View style={styles.gradeRow}>
        <Text style={[styles.gradeLabel, { color: colors.onSurface }]}>
          Grade: <Text style={{ color: scoreColor, fontWeight: '700' }}>{grade}</Text>
        </Text>
        <Text style={[styles.subtext, { color: colors.onSurfaceVariant }]}>Verified by Gemini Vision AI</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: SPACING.sm,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    borderWidth: 1,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    flex: 1,
    flexShrink: 1,
  },
  scoreText: {
    fontSize: 18,
    fontWeight: '900',
    marginLeft: 8,
  },
  track: {
    height: 10,
    borderRadius: RADIUS.full,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: RADIUS.full,
  },
  gradeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  gradeLabel: {
    fontSize: 12,
    flexShrink: 1,
  },
  subtext: {
    fontSize: 10,
    flexShrink: 1,
    marginLeft: 8,
  },
});
