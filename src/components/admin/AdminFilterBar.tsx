import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

export interface AdminFilterBarProps {
  activeFilter: string;
  onSelectFilter: (filter: string) => void;
}

export const ADMIN_FILTERS = [
  { id: 'ALL', label: 'All Operations' },
  { id: 'DONORS', label: 'Donors' },
  { id: 'NGOS', label: 'NGOs' },
  { id: 'VOLUNTEERS', label: 'Volunteers' },
  { id: 'ACTIVE_DELIVERIES', label: 'Active Deliveries' },
  { id: 'AVAILABLE_VOLUNTEERS', label: 'Available Drivers' },
  { id: 'PENDING_REQUESTS', label: 'Pending Requests' },
  { id: 'COMPLETED_DELIVERIES', label: 'Completed' },
  { id: 'CANCELLED_DELIVERIES', label: 'Cancelled' },
];

export const AdminFilterBar: React.FC<AdminFilterBarProps> = ({ activeFilter, onSelectFilter }) => {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {ADMIN_FILTERS.map((item) => {
          const isActive = activeFilter === item.id;
          return (
            <TouchableOpacity
              key={item.id}
              onPress={() => onSelectFilter(item.id)}
              style={[
                styles.filterChip,
                {
                  backgroundColor: isActive ? colors.primary : colors.surfaceContainerHigh,
                  borderColor: isActive ? colors.primary : colors.outlineVariant,
                },
              ]}
            >
              <Text
                style={[
                  styles.filterText,
                  {
                    color: isActive ? colors.onPrimary : colors.onSurfaceVariant,
                    fontWeight: isActive ? '800' : '600',
                  },
                ]}
              >
                {item.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 10,
  },
  scrollContent: {
    gap: 8,
    paddingHorizontal: 2,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterText: {
    fontSize: 12,
  },
});
