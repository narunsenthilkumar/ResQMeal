import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { WifiOff, RefreshCw } from 'lucide-react-native';

interface OfflineBannerProps {
  onRetry?: () => void;
  message?: string;
}

export const OfflineBanner: React.FC<OfflineBannerProps> = ({
  onRetry,
  message = 'Network connection offline. Operating on cached local data.',
}) => {
  const { colors } = useTheme();

  return (
    <View style={[styles.banner, { backgroundColor: colors.errorContainer, borderColor: colors.error }]}>
      <WifiOff size={16} color={colors.onErrorContainer} />
      <Text style={[styles.text, { color: colors.onErrorContainer }]}>{message}</Text>
      {onRetry ? (
        <TouchableOpacity style={styles.retryBtn} onPress={onRetry}>
          <RefreshCw size={14} color={colors.onErrorContainer} />
          <Text style={[styles.retryText, { color: colors.onErrorContainer }]}>Retry</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    marginHorizontal: 16,
    marginTop: 8,
    gap: 8,
  },
  text: { flex: 1, fontSize: 11, fontWeight: '600' },
  retryBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 6, paddingVertical: 3, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.2)' },
  retryText: { fontSize: 11, fontWeight: '700' },
});
