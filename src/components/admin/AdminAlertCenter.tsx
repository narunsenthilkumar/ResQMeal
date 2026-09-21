import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { OperationalAlert, AlertSeverity } from '../../types';
import { firestoreService } from '../../services/firebase/firestoreService';
import { demoModeService } from '../../services/demoModeService';

export interface AdminAlertCenterProps {
  onSelectAlert?: (alert: OperationalAlert) => void;
}

export const AdminAlertCenter: React.FC<AdminAlertCenterProps> = ({ onSelectAlert }) => {
  const { colors } = useTheme();
  const [alerts, setAlerts] = useState<OperationalAlert[]>([]);
  const [selectedSeverity, setSelectedSeverity] = useState<string>('ALL');

  useEffect(() => {
    if (demoModeService.isDemoMode()) {
      setAlerts(demoModeService.getDemoAlerts());
      return;
    }

    const unsub = firestoreService.subscribeToAlerts((liveAlerts) => {
      if (liveAlerts && liveAlerts.length > 0) {
        const uniqueAlerts = Array.from(new Map(liveAlerts.map((a) => [a.id, a])).values());
        setAlerts(uniqueAlerts);
      } else {
        // Fallback default system alerts if empty
        setAlerts([
          {
            id: 'sys-1',
            type: 'donation_expiring',
            severity: 'HIGH',
            title: 'Donor Surplus Expiring',
            message: 'Metro Market bakery batch expires in 2 hours.',
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            resolved: false,
          },
        ]);
      }
    });

    return () => {
      if (unsub) unsub();
    };
  }, []);

  const handleResolve = async (alertId: string) => {
    await firestoreService.resolveAlert(alertId);
    setAlerts((prev) => prev.map((a) => (a.id === alertId ? { ...a, resolved: true } : a)));
  };

  const getSeverityBadgeColor = (severity: AlertSeverity) => {
    switch (severity) {
      case 'CRITICAL':
        return '#DC2626';
      case 'HIGH':
        return '#EA580C';
      case 'MEDIUM':
        return '#D97706';
      case 'LOW':
        return '#2563EB';
      default:
        return colors.outline;
    }
  };

  const filteredAlerts = alerts.filter((a) => {
    if (selectedSeverity !== 'ALL' && a.severity !== selectedSeverity) return false;
    return true;
  });

  return (
    <View style={[styles.card, { backgroundColor: colors.surfaceContainerLow, borderColor: colors.outlineVariant }]}>
      <View style={styles.headerRow}>
        <Text style={[styles.cardTitle, { color: colors.onSurface }]}>🚨 Operational Alert Center</Text>
        <Text style={[styles.countBadge, { backgroundColor: colors.errorContainer, color: colors.onErrorContainer }]}>
          {alerts.filter((a) => !a.resolved).length} Unresolved
        </Text>
      </View>

      {/* Filter Tabs */}
      <View style={styles.tabsRow}>
        {['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map((sev) => {
          const active = selectedSeverity === sev;
          return (
            <TouchableOpacity
              key={sev}
              onPress={() => setSelectedSeverity(sev)}
              style={[
                styles.tabBtn,
                {
                  backgroundColor: active ? colors.primary : colors.surfaceContainerHigh,
                },
              ]}
            >
              <Text style={[styles.tabText, { color: active ? colors.onPrimary : colors.onSurfaceVariant }]}>
                {sev}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Alert List */}
      {filteredAlerts.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={[styles.emptyText, { color: colors.onSurfaceVariant }]}>No active alerts found.</Text>
        </View>
      ) : (
        <FlatList
          data={filteredAlerts}
          keyExtractor={(item, index) => (item.id ? `${item.id}-${index}` : `alert-${index}`)}
          scrollEnabled={false}
          renderItem={({ item }) => {
            const badgeBg = getSeverityBadgeColor(item.severity);
            return (
              <TouchableOpacity
                onPress={() => onSelectAlert && onSelectAlert(item)}
                style={[
                  styles.alertItem,
                  {
                    backgroundColor: item.resolved ? colors.surfaceContainer : colors.surfaceContainerHigh,
                    borderColor: colors.outlineVariant,
                    opacity: item.resolved ? 0.6 : 1.0,
                  },
                ]}
              >
                <View style={styles.alertHeader}>
                  <View style={styles.titleWithBadge}>
                    <View style={[styles.sevBadge, { backgroundColor: badgeBg }]}>
                      <Text style={styles.sevText}>{item.severity}</Text>
                    </View>
                    <Text style={[styles.alertTitle, { color: colors.onSurface }]}>{item.title}</Text>
                  </View>
                  <Text style={[styles.timeText, { color: colors.onSurfaceVariant }]}>{item.timestamp}</Text>
                </View>

                <Text style={[styles.messageText, { color: colors.onSurfaceVariant }]}>{item.message}</Text>

                <View style={styles.actionRow}>
                  {!item.resolved ? (
                    <TouchableOpacity
                      onPress={() => handleResolve(item.id)}
                      style={[styles.resolveBtn, { backgroundColor: colors.primary }]}
                    >
                      <Text style={[styles.resolveBtnText, { color: colors.onPrimary }]}>Mark Resolved</Text>
                    </TouchableOpacity>
                  ) : (
                    <Text style={[styles.resolvedLabel, { color: colors.primary }]}>✓ Resolved</Text>
                  )}
                </View>
              </TouchableOpacity>
            );
          }}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  countBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    fontSize: 12,
    fontWeight: '700',
  },
  tabsRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 12,
  },
  tabBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  tabText: {
    fontSize: 11,
    fontWeight: '700',
  },
  emptyState: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 13,
  },
  alertItem: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    marginBottom: 10,
  },
  alertHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  titleWithBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sevBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  sevText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
  alertTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  timeText: {
    fontSize: 11,
  },
  messageText: {
    fontSize: 12,
    marginBottom: 8,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  resolveBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  resolveBtnText: {
    fontSize: 11,
    fontWeight: '700',
  },
  resolvedLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
});
