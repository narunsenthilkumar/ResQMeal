import React, { useEffect, memo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { Clock, Navigation, Zap } from 'lucide-react-native';

interface ETAIndicatorProps {
  etaMins: number;
  distanceKm: number;
  trafficStatus?: 'normal' | 'moderate' | 'heavy';
  onETAChanged?: (etaMins: number) => void;
  style?: any;
}

export const ETAIndicatorComponent: React.FC<ETAIndicatorProps> = ({
  etaMins,
  distanceKm,
  trafficStatus = 'normal',
  onETAChanged,
  style,
}) => {
  const { colors } = useTheme();

  useEffect(() => {
    if (onETAChanged) {
      onETAChanged(etaMins);
    }
  }, [etaMins, onETAChanged]);

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.surfaceContainerHigh, borderColor: colors.outlineVariant },
        style,
      ]}
    >
      <View style={styles.row}>
        <Clock size={16} color={colors.primary} />
        <Text style={[styles.etaValue, { color: colors.onSurface }]}>
          ETA: <Text style={{ color: colors.primary, fontWeight: '800' }}>{etaMins} mins</Text>
        </Text>
      </View>

      <View style={styles.subRow}>
        <Navigation size={12} color={colors.onSurfaceVariant} />
        <Text style={[styles.subText, { color: colors.onSurfaceVariant }]}>
          {distanceKm} km remaining
        </Text>
        <Text style={[styles.trafficTag, { color: trafficStatus === 'heavy' ? colors.error : colors.secondary }]}>
          • {trafficStatus.toUpperCase()} TRAFFIC
        </Text>
      </View>
    </View>
  );
};

export const ETAIndicator = memo(ETAIndicatorComponent);

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    elevation: 4,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  etaValue: { fontSize: 13, fontWeight: '700' },
  subRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  subText: { fontSize: 11, fontWeight: '600' },
  trafficTag: { fontSize: 10, fontWeight: '800', marginLeft: 4 },
});
