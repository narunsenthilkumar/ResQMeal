import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Input } from '../../components/common/Input';
import { useTheme } from '../../context/ThemeContext';
import { useDonations } from '../../context/DonationContext';

export const NGOHistoryScreen = ({ navigation }: any) => {
  const { colors } = useTheme();
  const { filteredDonations, searchQuery, setSearchQuery, statusFilter, setStatusFilter } = useDonations();

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Card variant="surface">
        <Badge label="RECIPIENT DISTRIBUTION LOG" type="neutral" />
        <Text style={[styles.title, { color: colors.onSurface }]}>Distribution History</Text>
        <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>Verified history of claimed & distributed food batches</Text>
      </Card>

      <Input
        label=""
        placeholder="Search distribution history..."
        value={searchQuery}
        onChangeText={setSearchQuery}
        containerStyle={{ marginTop: 8 }}
      />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginVertical: 8 }}>
        <View style={styles.chipRow}>
          {['All', 'Delivered', 'Claimed', 'Pending', 'Cancelled'].map((st) => {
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

      {filteredDonations.map((batch, idx) => (
        <TouchableOpacity key={`${batch.id}-${idx}`} onPress={() => navigation.navigate('DonationDetails', { donationId: batch.id })}>
          <Card variant="container" style={{ marginTop: 8 }}>
            <View style={styles.rowBetween}>
              <Badge label={`DISPATCH #${batch.id.toUpperCase()}`} type="success" />
              <Text style={[styles.historyDate, { color: colors.onSurfaceVariant }]}>
                {new Date(batch.createdAt).toLocaleDateString()}
              </Text>
            </View>
            <Text style={[styles.itemTitle, { color: colors.onSurface }]}>{batch.title}</Text>
            <Text style={[styles.itemMeta, { color: colors.onSurfaceVariant }]}>
              Donor: {batch.donorName} • {batch.totalKg} kg ({batch.totalServings} Servings)
            </Text>
          </Card>
        </TouchableOpacity>
      ))}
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
  historyDate: { fontSize: 12 },
  itemTitle: { fontSize: 16, fontWeight: '700', marginTop: 4 },
  itemMeta: { fontSize: 13, marginTop: 2 },
});
