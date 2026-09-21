import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { useTheme } from '../../context/ThemeContext';
import { SPACING } from '../../theme/theme';

export const FoodRescueScoreScreen = ({ navigation }: any) => {
  const { colors } = useTheme();

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Card variant="glass" style={{ alignItems: 'center' }}>
        <Badge label="COMMUNITY HERO TIER" type="ai" />
        <Text style={[styles.scoreNumber, { color: colors.primaryFixed }]}>940</Text>
        <Text style={[styles.scoreTitle, { color: colors.onSurface }]}>Food Rescue Score</Text>
        <Text style={[styles.scoreSub, { color: colors.onSurfaceVariant }]}>Top 3% of Surplus Donors in Bay District</Text>
      </Card>

      <Card variant="container">
        <Text style={[styles.sectionTitle, { color: colors.onSurface }]}>Impact Breakdown</Text>
        <View style={styles.statRow}>
          <View style={[styles.statBox, { backgroundColor: colors.surfaceContainerLow }]}>
            <Text style={[styles.statVal, { color: colors.onSurface }]}>1,240 kg</Text>
            <Text style={[styles.statLbl, { color: colors.onSurfaceVariant }]}>Surplus Rescued</Text>
          </View>
          <View style={[styles.statBox, { backgroundColor: colors.surfaceContainerLow }]}>
            <Text style={[styles.statVal, { color: colors.onSurface }]}>3,100</Text>
            <Text style={[styles.statLbl, { color: colors.onSurfaceVariant }]}>Meals Served</Text>
          </View>
        </View>

        <View style={styles.statRow}>
          <View style={[styles.statBox, { backgroundColor: colors.surfaceContainerLow }]}>
            <Text style={[styles.statVal, { color: colors.onSurface }]}>2.35 Tons</Text>
            <Text style={[styles.statLbl, { color: colors.onSurfaceVariant }]}>CO2 Avoided</Text>
          </View>
          <View style={[styles.statBox, { backgroundColor: colors.surfaceContainerLow }]}>
            <Text style={[styles.statVal, { color: colors.onSurface }]}>$4,800</Text>
            <Text style={[styles.statLbl, { color: colors.onSurfaceVariant }]}>Tax Exemption</Text>
          </View>
        </View>

        <Button
          title="View Leaderboard Position"
          variant="primary"
          onPress={() => navigation.navigate('Leaderboard')}
          style={{ marginTop: SPACING.md }}
        />
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: SPACING.md, paddingTop: SPACING.xl },
  scoreNumber: { fontSize: 52, fontWeight: '900', marginTop: SPACING.xs },
  scoreTitle: { fontSize: 18, fontWeight: '700' },
  scoreSub: { fontSize: 12, marginTop: 4 },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: 8 },
  statRow: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 6 },
  statBox: { flex: 1, padding: SPACING.md, borderRadius: 8, marginHorizontal: 4, alignItems: 'center' },
  statVal: { fontSize: 18, fontWeight: '800' },
  statLbl: { fontSize: 11, marginTop: 2 },
});
