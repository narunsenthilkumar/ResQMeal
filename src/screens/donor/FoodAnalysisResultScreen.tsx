import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { AIFreshnessMeter } from '../../components/common/AIFreshnessMeter';
import { useTheme } from '../../context/ThemeContext';
import { SPACING } from '../../theme/theme';

export const FoodAnalysisResultScreen = ({ route, navigation }: any) => {
  const { colors } = useTheme();

  // Normalize incoming analysis to match AIFoodAnalysisResult field names
  const rawAnalysis = route?.params?.analysis;
  const analysis = {
    freshnessScore: rawAnalysis?.freshnessScore ?? 94,
    freshnessGrade: rawAnalysis?.freshnessGrade ?? 'Excellent',
    // Real API returns detectedFoodTypes; fallback uses a sample list
    detectedFoodTypes: rawAnalysis?.detectedFoodTypes ?? [
      'Artisan Sourdough Bread',
      'Whole Wheat Croissants',
      'Danish Pastries',
    ],
    // Real API returns recommendedExpiryHours
    recommendedExpiryHours: rawAnalysis?.recommendedExpiryHours ?? 12,
    // Real API returns confidenceScore (0–1); multiply ×100 for display
    confidencePercent: rawAnalysis?.confidenceScore != null
      ? Math.round(rawAnalysis.confidenceScore * 100)
      : 96,
    // Real API returns storageRecommendations (plural)
    storageRecommendations: rawAnalysis?.storageRecommendations ?? 'Store in dry temperature, avoid direct moisture',
    // Real API returns hazardWarnings array
    hazardWarnings: rawAnalysis?.hazardWarnings ?? ['Check for allergen sensitivity (Gluten, Wheat)'],
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Card variant="glass">
        <Badge label="GEMINI VISION AI" type="ai" />
        <Text style={[styles.title, { color: colors.onSurface }]}>AI Analysis Breakdown</Text>
        <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>Computer Vision inspection results</Text>
      </Card>

      <AIFreshnessMeter score={analysis.freshnessScore} grade={analysis.freshnessGrade} />

      <Card variant="container">
        <Text style={[styles.sectionHeader, { color: colors.onSurface }]}>Detected Surplus Items</Text>
        {(analysis.detectedFoodTypes ?? []).map((item: string, idx: number) => (
          <Badge key={idx} label={`• ${item}`} type="neutral" style={{ marginVertical: 3 }} />
        ))}

        <View style={styles.gridRow}>
          <View style={[styles.gridCell, { backgroundColor: colors.surfaceContainerLow }]}>
            <Text style={[styles.gridLabel, { color: colors.onSurfaceVariant }]}>Safe Window</Text>
            <Text style={[styles.gridValue, { color: colors.onSurface }]}>{analysis.recommendedExpiryHours} Hours</Text>
          </View>
          <View style={[styles.gridCell, { backgroundColor: colors.surfaceContainerLow }]}>
            <Text style={[styles.gridLabel, { color: colors.onSurfaceVariant }]}>AI Confidence</Text>
            <Text style={[styles.gridValue, { color: colors.onSurface }]}>{analysis.confidencePercent}%</Text>
          </View>
        </View>

        <Text style={[styles.sectionHeader, { color: colors.onSurface, marginTop: SPACING.md }]}>Storage Recommendation</Text>
        <Text style={[styles.recommendationText, { color: colors.onSurface }]}>{analysis.storageRecommendations}</Text>

        {(analysis.hazardWarnings ?? []).length > 0 && (
          <Text style={[styles.warningText, { color: colors.secondary }]}>
            ⚠️ {analysis.hazardWarnings.join(' • ')}
          </Text>
        )}

        <Button
          title="Auto-Fill Surplus Listing Form"
          variant="primary"
          onPress={() => navigation.navigate('DonateFood')}
          style={{ marginTop: SPACING.md }}
        />
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: SPACING.md, paddingTop: SPACING.xl },
  title: { fontSize: 24, fontWeight: '800', marginTop: SPACING.xs },
  subtitle: { fontSize: 13, marginTop: 4 },
  sectionHeader: { fontSize: 15, fontWeight: '700', marginBottom: 8 },
  gridRow: { flexDirection: 'row', marginTop: SPACING.sm },
  gridCell: { flex: 1, padding: SPACING.sm, borderRadius: 8, marginHorizontal: 4 },
  gridLabel: { fontSize: 11 },
  gridValue: { fontSize: 15, fontWeight: '700', marginTop: 2 },
  recommendationText: { fontSize: 13, lineHeight: 18 },
  warningText: { fontSize: 12, marginTop: 4, fontWeight: '600' },
});
