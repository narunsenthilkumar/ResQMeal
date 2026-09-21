import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { AccuracyCategory, LocationPermissionStatus } from '../../types/location';
import { locationService } from '../../services/location/locationService';
import { MapPin, Navigation, AlertTriangle, Settings, RefreshCw } from 'lucide-react-native';

interface GpsAccuracyBadgeProps {
  accuracy?: number | null;
  accuracyCategory?: AccuracyCategory;
  isAcquiring?: boolean;
  isPrecise?: boolean;
  servicesEnabled?: boolean;
  permissionStatus?: LocationPermissionStatus;
  sampleNumber?: number;
  onOpenSettings?: () => void;
  onEnableLocation?: () => void;
  onTryAgain?: () => void;
  style?: any;
}

export const GpsAccuracyBadge: React.FC<GpsAccuracyBadgeProps> = ({
  accuracy,
  accuracyCategory,
  isAcquiring = false,
  isPrecise = true,
  servicesEnabled = true,
  permissionStatus = 'granted',
  sampleNumber,
  onOpenSettings,
  onEnableLocation,
  onTryAgain,
  style,
}) => {
  const { colors } = useTheme();

  // 1. Location services disabled state
  if (servicesEnabled === false) {
    return (
      <View style={[styles.container, styles.warningBox, { backgroundColor: '#FFF3E0', borderColor: '#FFE0B2' }, style]}>
        <View style={styles.row}>
          <AlertTriangle size={16} color="#E65100" />
          <Text style={[styles.titleText, { color: '#E65100' }]}>📍 Location services are disabled.</Text>
        </View>
        <Text style={[styles.subText, { color: '#BF360C' }]}>
          Please turn on GPS location on your device to enable rescue tracking.
        </Text>
        {onEnableLocation && (
          <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#E65100' }]} onPress={onEnableLocation}>
            <Navigation size={14} color="#FFFFFF" />
            <Text style={styles.btnText}>Enable Location</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }

  // 2. Permission denied state
  if (permissionStatus === 'denied') {
    return (
      <View style={[styles.container, styles.warningBox, { backgroundColor: '#FFEBEE', borderColor: '#FFCDD2' }, style]}>
        <View style={styles.row}>
          <AlertTriangle size={16} color="#C62828" />
          <Text style={[styles.titleText, { color: '#C62828' }]}>📍 Location Permission Required</Text>
        </View>
        <Text style={[styles.subText, { color: '#B71C1C' }]}>
          Grant location access to display your position and calculate accurate delivery routes.
        </Text>
        {onOpenSettings && (
          <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#C62828' }]} onPress={onOpenSettings}>
            <Settings size={14} color="#FFFFFF" />
            <Text style={styles.btnText}>Open Settings</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }

  // 3. Approximate / Coarse location warning state
  if (isPrecise === false) {
    return (
      <View style={[styles.container, styles.warningBox, { backgroundColor: '#FFF8E1', borderColor: '#FFE082' }, style]}>
        <View style={styles.row}>
          <AlertTriangle size={16} color="#F57F17" />
          <Text style={[styles.titleText, { color: '#F57F17' }]}>📍 Precise Location is required.</Text>
        </View>
        <Text style={[styles.subText, { color: '#F57F17' }]}>
          Precise Location is disabled in Android settings. Enable Precise Location for accurate pickup tracking.
        </Text>
        {onOpenSettings && (
          <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#F57F17' }]} onPress={onOpenSettings}>
            <Settings size={14} color="#FFFFFF" />
            <Text style={styles.btnText}>Open Settings</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }

  // 4. Acquiring / Sampling state
  if (isAcquiring) {
    return (
      <View style={[styles.pillBadge, { backgroundColor: colors.surfaceContainerHigh, borderColor: colors.primary }, style]}>
        <RefreshCw size={14} color={colors.primary} style={{ marginRight: 6 }} />
        <Text style={[styles.pillText, { color: colors.primary }]}>
          📍 Detecting precise location... {sampleNumber ? `(Sample #${sampleNumber})` : ''}
        </Text>
      </View>
    );
  }

  // 5. Normal Measured Accuracy display
  const details = locationService.getAccuracyDetails(accuracy);
  const category = accuracyCategory || details.category;

  let bgHex = colors.surfaceContainerLow;
  let textHex = colors.onSurface;
  let borderHex = colors.outlineVariant;

  if (category === 'high') {
    bgHex = colors.secondaryContainer || '#E8F5E9';
    textHex = colors.onSecondaryContainer || '#1B5E20';
    borderHex = '#A5D6A7';
  } else if (category === 'good') {
    bgHex = '#E0F2F1';
    textHex = '#004D40';
    borderHex = '#80CBC4';
  } else if (category === 'acceptable') {
    bgHex = '#FFF8E1';
    textHex = '#F57F17';
    borderHex = '#FFE082';
  } else if (category === 'poor') {
    bgHex = '#FFF3E0';
    textHex = '#E65100';
    borderHex = '#FFCC80';
  } else if (category === 'very_poor') {
    bgHex = '#FFEBEE';
    textHex = '#C62828';
    borderHex = '#EF9A9A';
  }

  return (
    <View style={[styles.pillBadge, { backgroundColor: bgHex, borderColor: borderHex }, style]}>
      <MapPin size={14} color={textHex} style={{ marginRight: 6 }} />
      <Text style={[styles.pillText, { color: textHex }]}>
        📍 {details.text}
      </Text>
      {onTryAgain && (category === 'poor' || category === 'very_poor' || category === 'unavailable') && (
        <TouchableOpacity style={{ marginLeft: 8 }} onPress={onTryAgain}>
          <RefreshCw size={12} color={textHex} />
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  pillBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  pillText: {
    fontSize: 12,
    fontWeight: '700',
  },
  container: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginVertical: 6,
  },
  warningBox: {
    width: '100%',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  titleText: {
    fontSize: 14,
    fontWeight: '700',
    marginLeft: 6,
  },
  subText: {
    fontSize: 12,
    marginTop: 2,
    lineHeight: 16,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    marginTop: 8,
  },
  btnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 6,
  },
});
