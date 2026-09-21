import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Input } from '../../components/common/Input';
import { useTheme } from '../../context/ThemeContext';
import { useDonations } from '../../context/DonationContext';
import { useAuth } from '../../context/AuthContext';
import { ImageOff, Sparkles, Search, X } from 'lucide-react-native';
import { convertNGOSearchToFilters } from '../../services/ai/nlpService';
import { donationPriorityService } from '../../services/ai/donationPriorityService';
import { NGOSearchFilters, DonationBatch } from '../../types';

export const IncomingDonationsScreen = ({ navigation }: any) => {
  const { colors } = useTheme();
  const { user } = useAuth();
  const {
    filteredDonations,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    timeFilter,
    setTimeFilter,
    claimDonation,
  } = useDonations();

  const [failedImageIds, setFailedImageIds] = useState<Record<string, boolean>>({});

  // Phase 2 AI Natural Language Search State
  const [aiSearchInput, setAiSearchInput] = useState('');
  const [isSearchingAI, setIsSearchingAI] = useState(false);
  const [activeAIFilters, setActiveAIFilters] = useState<NGOSearchFilters | null>(null);

  const handleAISearch = async () => {
    if (!aiSearchInput.trim()) return;
    setIsSearchingAI(true);
    try {
      const filters = await convertNGOSearchToFilters(aiSearchInput);
      setActiveAIFilters(filters);
    } catch (err) {
      console.warn('AI search error:', err);
    } finally {
      setIsSearchingAI(false);
    }
  };

  const handleClearAISearch = () => {
    setAiSearchInput('');
    setActiveAIFilters(null);
  };

  const handleClaim = async (batchId: string) => {
    await claimDonation(batchId, user?.id || 'ngo-101', user?.name || 'Hope Shelter Express', '1088 Howard Street');
    navigation.navigate('AssignVolunteer', { donationId: batchId });
  };

  const handleImageError = (id: string) => {
    setFailedImageIds((prev) => ({ ...prev, [id]: true }));
  };

  // Apply Phase 2 AI Filters on top of existing filteredDonations
  const displayedDonations = filteredDonations.filter((batch) => {
    if (!activeAIFilters) return true;

    if (activeAIFilters.foodCategory && batch.category !== activeAIFilters.foodCategory) {
      return false;
    }

    if (activeAIFilters.dietType && batch.dietType && batch.dietType !== activeAIFilters.dietType) {
      return false;
    }

    if (activeAIFilters.minimumMeals && batch.totalServings < activeAIFilters.minimumMeals) {
      return false;
    }

    if (activeAIFilters.keywords && activeAIFilters.keywords.length > 0) {
      const batchStr = `${batch.title} ${batch.description || ''} ${batch.donorName}`.toLowerCase();
      const matchesKeyword = activeAIFilters.keywords.some((kw) => batchStr.includes(kw));
      if (!matchesKeyword) return false;
    }

    return true;
  });

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Card variant="glass">
        <Badge label="SURPLUS LOGISTICS FEED" type="info" />
        <Text style={[styles.title, { color: colors.onSurface }]}>Incoming Surplus Feed</Text>
        <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>Real-time surplus listings available within 5 km radius</Text>
      </Card>

      {/* PHASE 2 — NGO NATURAL LANGUAGE SEARCH CARD */}
      <Card variant="container" style={{ marginTop: 10, borderColor: colors.primaryContainer, borderWidth: 1 }}>
        <View style={styles.rowBetween}>
          <Text style={[styles.cardTitle, { color: colors.primary, fontSize: 15, marginTop: 0 }]}>
            🔎 AI Donation Search
          </Text>
          <Badge label="AI POWERED" type="ai" />
        </View>
        <Text style={[styles.subtitle, { color: colors.onSurfaceVariant, marginVertical: 4 }]}>
          "What are you looking for?" Describe requirements naturally.
        </Text>

        <Input
          label=""
          placeholder='e.g. "Find vegetarian food for at least 50 people within 5 km that needs pickup before 6 PM."'
          value={aiSearchInput}
          onChangeText={setAiSearchInput}
          multiline
          containerStyle={{ marginTop: 4 }}
        />

        <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
          <Button
            title={isSearchingAI ? 'Searching...' : '✨ Search with AI'}
            variant="ai"
            icon={<Sparkles size={14} color={colors.onPrimaryContainer} />}
            onPress={handleAISearch}
            isLoading={isSearchingAI}
            style={{ flex: 1 }}
          />
          {activeAIFilters && (
            <Button
              title="Clear AI Filters"
              variant="outline"
              icon={<X size={14} color={colors.onSurface} />}
              onPress={handleClearAISearch}
            />
          )}
        </View>

        {/* ACTIVE AI FILTER CHIPS */}
        {activeAIFilters && (
          <View style={styles.activeFiltersRow}>
            <Text style={[styles.activeFilterLabel, { color: colors.primary }]}>Active AI Filters:</Text>
            {activeAIFilters.foodCategory && (
              <View style={[styles.aiChip, { backgroundColor: colors.primaryContainer }]}>
                <Text style={[styles.aiChipText, { color: colors.onPrimaryContainer }]}>
                  🍱 {activeAIFilters.foodCategory.replace('_', ' ')}
                </Text>
              </View>
            )}
            {activeAIFilters.dietType && (
              <View style={[styles.aiChip, { backgroundColor: colors.secondaryContainer }]}>
                <Text style={[styles.aiChipText, { color: colors.onSecondaryContainer }]}>
                  🥬 {activeAIFilters.dietType.replace('_', ' ')}
                </Text>
              </View>
            )}
            {activeAIFilters.minimumMeals && (
              <View style={[styles.aiChip, { backgroundColor: colors.surfaceContainerHigh }]}>
                <Text style={[styles.aiChipText, { color: colors.onSurface }]}>
                  👥 ≥{activeAIFilters.minimumMeals} meals
                </Text>
              </View>
            )}
            {activeAIFilters.radiusKm && (
              <View style={[styles.aiChip, { backgroundColor: colors.surfaceContainerHigh }]}>
                <Text style={[styles.aiChipText, { color: colors.onSurface }]}>
                  📍 ≤{activeAIFilters.radiusKm} km
                </Text>
              </View>
            )}
          </View>
        )}
      </Card>

      {/* Standard Search Input */}
      <Input
        label=""
        placeholder="Filter listings by donor, title, or ID..."
        value={searchQuery}
        onChangeText={setSearchQuery}
        containerStyle={{ marginTop: 8 }}
      />

      {/* Filter Chips Row 1: Status */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginVertical: 4 }}>
        <View style={styles.chipRow}>
          {['All', 'Pending', 'Claimed', 'Delivered', 'Cancelled'].map((st) => {
            const isSelected = statusFilter === st;
            return (
              <TouchableOpacity
                key={st}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: isSelected ? colors.primary : colors.surfaceContainerLow,
                    borderColor: isSelected ? colors.primary : colors.outlineVariant,
                  },
                ]}
                onPress={() => setStatusFilter(st as any)}
              >
                <Text style={{ fontSize: 11, fontWeight: '700', color: isSelected ? colors.onPrimary : colors.onSurface }}>
                  {st}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      {/* Filter Chips Row 2: Time Window */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
        <View style={styles.chipRow}>
          {['All', 'Today', 'This Week', 'This Month'].map((tf) => {
            const isSelected = timeFilter === tf;
            return (
              <TouchableOpacity
                key={tf}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: isSelected ? colors.secondary : colors.surfaceContainerLow,
                    borderColor: isSelected ? colors.secondary : colors.outlineVariant,
                  },
                ]}
                onPress={() => setTimeFilter(tf as any)}
              >
                <Text style={{ fontSize: 11, fontWeight: '700', color: isSelected ? colors.onSecondary : colors.onSurface }}>
                  {tf}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      {displayedDonations.length === 0 ? (
        <Card variant="container" style={{ padding: 24, alignItems: 'center' }}>
          <Text style={{ fontSize: 32 }}>📡</Text>
          <Text style={{ color: colors.onSurface, fontWeight: '700', fontSize: 16, marginTop: 8 }}>No Listings Match Filter</Text>
          <Text style={{ color: colors.onSurfaceVariant, fontSize: 12, marginTop: 4 }}>Try clearing AI search or filter query.</Text>
        </Card>
      ) : (
        displayedDonations.map((batch, idx) => {
          const hasError = failedImageIds[batch.id];
          // Phase 3 AI Priority Score & Explainable Calculation
          const priorityInfo = donationPriorityService.calculatePriority(batch);
          const isUrgent = priorityInfo.priorityLevel === 'URGENT' || priorityInfo.priorityLevel === 'HIGH';
          const isMedium = priorityInfo.priorityLevel === 'MEDIUM';

          return (
            <Card key={`${batch.id}-${idx}`} variant="container" style={{ marginTop: 8 }}>
              <TouchableOpacity onPress={() => navigation.navigate('DonationDetails', { donationId: batch.id })}>
                <View style={styles.rowBetween}>
                  <Badge label={batch.id.toUpperCase()} type="warning" />
                  {/* PHASE 3 — EXPLAINABLE AI PRIORITY BADGE */}
                  <Badge
                    label={
                      isUrgent
                        ? '🔴 HIGH PRIORITY'
                        : isMedium
                        ? '🟠 MEDIUM PRIORITY'
                        : '🟢 LOW PRIORITY'
                    }
                    type={isUrgent ? 'error' : isMedium ? 'warning' : 'success'}
                  />
                </View>

                {/* Food Image Banner */}
                <View style={[styles.imageCard, { backgroundColor: colors.surfaceContainerLow, borderColor: colors.outlineVariant }]}>
                  {batch.imageUrl && !hasError ? (
                    <Image
                      source={{ uri: batch.imageUrl }}
                      style={styles.cardImage}
                      resizeMode="cover"
                      onError={() => handleImageError(batch.id)}
                    />
                  ) : (
                    <View style={styles.imageFallback}>
                      <ImageOff size={24} color={colors.onSurfaceVariant} />
                      <Text style={[styles.fallbackLabel, { color: colors.onSurfaceVariant }]}>No photo available</Text>
                    </View>
                  )}
                </View>

                <Text style={[styles.cardTitle, { color: colors.onSurface }]}>{batch.foodName || batch.title}</Text>
                <Text style={[styles.metaText, { color: colors.onSurfaceVariant }]}>
                  Donor: {batch.donorName} • {batch.donorAddress}
                </Text>
                <Text style={[styles.metaText, { color: colors.onSurfaceVariant }]}>
                  Quantity: {batch.totalKg} kg ({batch.totalServings} Servings)
                </Text>

                {/* PHASE 3 — EXPLAINABLE AI PRIORITY REASON BOX */}
                {priorityInfo.explainableReason && (
                  <View style={[styles.priorityReasonBox, { backgroundColor: colors.surfaceContainerLow }]}>
                    <Text style={[styles.priorityReasonText, { color: colors.onSurfaceVariant }]}>
                      ✨ <Text style={{ fontWeight: '700', color: colors.primary }}>AI Priority:</Text> {priorityInfo.explainableReason}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>

              <Button
                title={batch.status === 'claimed' || batch.status === 'volunteer_assigned' ? 'Assign Driver' : 'Claim Surplus Batch'}
                variant={batch.status === 'claimed' || batch.status === 'volunteer_assigned' ? 'ai' : 'primary'}
                onPress={() => handleClaim(batch.id)}
                style={{ marginTop: 12 }}
              />
            </Card>
          );
        })
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingTop: 20 },
  title: { fontSize: 24, fontWeight: '800', marginTop: 4 },
  subtitle: { fontSize: 13, marginTop: 4 },
  chipRow: { flexDirection: 'row', gap: 6 },
  filterChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, borderWidth: 1 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  timer: { fontSize: 12, fontWeight: '600' },
  imageCard: { height: 130, borderRadius: 10, borderWidth: 1, marginTop: 8, overflow: 'hidden' },
  cardImage: { width: '100%', height: '100%' },
  imageFallback: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  fallbackLabel: { fontSize: 11, fontWeight: '600', marginTop: 4 },
  cardTitle: { fontSize: 17, fontWeight: '700', marginTop: 6 },
  metaText: { fontSize: 12, marginTop: 3 },
  activeFiltersRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6, marginTop: 10 },
  activeFilterLabel: { fontSize: 11, fontWeight: '700' },
  aiChip: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 12 },
  aiChipText: { fontSize: 11, fontWeight: '700' },
  priorityReasonBox: { marginTop: 6, padding: 8, borderRadius: 6 },
  priorityReasonText: { fontSize: 11, lineHeight: 15 },
});
