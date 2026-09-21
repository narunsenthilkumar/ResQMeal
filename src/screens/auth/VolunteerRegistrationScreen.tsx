import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Badge } from '../../components/common/Badge';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { authValidation } from '../../utils/authValidation';
import { DropdownPickerModal, DropdownOption } from '../../components/modals/DropdownPickerModal';
import { MapPin } from 'lucide-react-native';

const VEHICLE_TYPES: DropdownOption[] = [
  { id: 'motorcycle', label: 'Motorcycle / Scooter', subtitle: 'Fast urban delivery (up to 40 kg)', icon: '🏍️' },
  { id: 'van', label: 'Express Delivery Van', subtitle: 'Bulk pallet rescue (up to 500 kg)', icon: '🚐' },
  { id: 'car', label: 'Personal Sedan / SUV', subtitle: 'Medium cargo rescue (up to 150 kg)', icon: '🚗' },
  { id: 'bicycle', label: 'Bicycle / Cargo E-Bike', subtitle: 'Eco-friendly short haul (up to 25 kg)', icon: '🚲' },
  { id: 'on_foot', label: 'On-Foot Walker', subtitle: 'Hyperlocal neighborhood rescue', icon: '🚶' },
];

export const VolunteerRegistrationScreen = ({ navigation }: any) => {
  const { colors } = useTheme();
  const { register, isLoading } = useAuth();

  const [volName, setVolName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [vehicle, setVehicle] = useState<DropdownOption>(VEHICLE_TYPES[0]);
  const [operatingArea, setOperatingArea] = useState('');
  const [licenseNo, setLicenseNo] = useState('');

  const [error, setError] = useState('');
  const [isDetectingGps, setIsDetectingGps] = useState(false);
  const [showVehicleDropdown, setShowVehicleDropdown] = useState(false);

  const passVal = authValidation.validatePassword(password);

  const handleDetectGps = () => {
    setIsDetectingGps(true);
    setTimeout(() => {
      setOperatingArea('Current GPS: 37.7780° N, 122.4150° W (Downtown District)');
      setIsDetectingGps(false);
    }, 1000);
  };

  const handleSubmit = async () => {
    const normalizedEmail = authValidation.normalizeEmail(email);

    if (!volName.trim()) {
      setError('Please enter your full legal name.');
      return;
    }
    if (!authValidation.validateEmail(normalizedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!passVal.isValid) {
      setError('Password does not meet security requirements.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Confirm Password does not match Password.');
      return;
    }

    setError('');

    try {
      await register('volunteer', normalizedEmail, password, {
        name: volName.trim(),
        vehicleType: vehicle.id as any,
        operatingArea: operatingArea.trim() || 'Downtown Area',
        phone: phone.trim(),
        isAvailable: true,
      });

      navigation.replace('VolunteerTabs');
    } catch (err: any) {
      const friendlyMsg = authValidation.getFirebaseErrorMessage(err);
      setError(friendlyMsg);
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Card variant="glass">
        <Badge label="VOLUNTEER DRIVER REGISTRATION" type="warning" />
        <Text style={[styles.title, { color: colors.onSurface }]}>Register Volunteer Driver</Text>
        <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>
          Join the food rescue fleet with Firebase Authentication identity.
        </Text>
      </Card>

      <Card variant="container" style={styles.form}>
        {error ? (
          <View style={[styles.errorBox, { backgroundColor: colors.errorContainer }]}>
            <Text style={[styles.errorText, { color: colors.onErrorContainer }]}>{error}</Text>
          </View>
        ) : null}

        <Input
          label="Full Legal Name *"
          placeholder="e.g. Alex Mercer"
          value={volName}
          onChangeText={(val) => { setVolName(val); setError(''); }}
        />

        <Text style={[styles.fieldLabel, { color: colors.onSurface, marginTop: 8 }]}>Vehicle Transport Type</Text>
        <TouchableOpacity
          style={[styles.dropdownBtn, { backgroundColor: colors.surfaceContainerHighest, borderColor: colors.outlineVariant }]}
          onPress={() => setShowVehicleDropdown(true)}
        >
          <Text style={{ fontSize: 18, marginRight: 8 }}>{vehicle.icon}</Text>
          <View style={{ flex: 1 }}>
            <Text style={[styles.dropdownLabel, { color: colors.onSurface }]}>{vehicle.label}</Text>
            <Text style={{ fontSize: 11, color: colors.onSurfaceVariant }}>{vehicle.subtitle}</Text>
          </View>
          <Text style={{ color: colors.primary, fontWeight: '700' }}>Change</Text>
        </TouchableOpacity>

        <Input
          label="Email Address *"
          placeholder="alex.mercer@foodlink.org"
          value={email}
          onChangeText={(val) => { setEmail(val); setError(''); }}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <Input
          label="Mobile Phone *"
          placeholder="+1 (555) 492-1029"
          value={phone}
          onChangeText={(val) => { setPhone(val); setError(''); }}
          keyboardType="phone-pad"
        />

        <Input
          label="Password *"
          placeholder="••••••••••••"
          value={password}
          onChangeText={(val) => { setPassword(val); setError(''); }}
          secureTextEntry
        />

        {/* Live Password Indicator */}
        <View style={[styles.indicatorBox, { backgroundColor: colors.surfaceContainerLow, borderColor: colors.outlineVariant }]}>
          <Text style={[styles.indicatorHeader, { color: colors.onSurface }]}>Password Requirements:</Text>
          <Text style={{ fontSize: 12, color: passVal.hasMinLength ? '#16A34A' : colors.onSurfaceVariant }}>
            {passVal.hasMinLength ? '✓' : '○'} 8+ Characters
          </Text>
          <Text style={{ fontSize: 12, color: passVal.hasUppercase ? '#16A34A' : colors.onSurfaceVariant }}>
            {passVal.hasUppercase ? '✓' : '○'} At least one Uppercase letter
          </Text>
          <Text style={{ fontSize: 12, color: passVal.hasLowercase ? '#16A34A' : colors.onSurfaceVariant }}>
            {passVal.hasLowercase ? '✓' : '○'} At least one Lowercase letter
          </Text>
          <Text style={{ fontSize: 12, color: passVal.hasNumber ? '#16A34A' : colors.onSurfaceVariant }}>
            {passVal.hasNumber ? '✓' : '○'} At least one Number
          </Text>
        </View>

        <Input
          label="Confirm Password *"
          placeholder="••••••••••••"
          value={confirmPassword}
          onChangeText={(val) => { setConfirmPassword(val); setError(''); }}
          secureTextEntry
        />

        <View style={styles.fieldHeaderRow}>
          <Text style={[styles.fieldLabel, { color: colors.onSurface }]}>Operating Area & GPS Hub 📍</Text>
          <TouchableOpacity style={styles.gpsBtn} onPress={handleDetectGps}>
            <MapPin size={14} color={colors.primary} />
            <Text style={[styles.gpsText, { color: colors.primary }]}>
              {isDetectingGps ? 'Detecting GPS...' : 'Detect GPS Area'}
            </Text>
          </TouchableOpacity>
        </View>

        <Input
          label=""
          placeholder="e.g. Downtown & Bay Area"
          value={operatingArea}
          onChangeText={setOperatingArea}
        />

        <Input
          label="Driver License # / Gov ID"
          placeholder="e.g. DL-2026-99102"
          value={licenseNo}
          onChangeText={setLicenseNo}
        />

        <Button
          title="Create Volunteer Account"
          variant="primary"
          onPress={handleSubmit}
          isLoading={isLoading}
          style={{ marginTop: 20 }}
        />

        <TouchableOpacity onPress={() => navigation.navigate('Login')} style={{ marginTop: 16 }}>
          <Text style={[styles.loginLink, { color: colors.onSurfaceVariant }]}>
            Already have an account? <Text style={{ color: colors.primary, fontWeight: '700' }}>Sign In</Text>
          </Text>
        </TouchableOpacity>
      </Card>

      <DropdownPickerModal
        visible={showVehicleDropdown}
        onClose={() => setShowVehicleDropdown(false)}
        title="Select Transport Vehicle Type"
        options={VEHICLE_TYPES}
        selectedValue={vehicle.id}
        onSelect={(opt) => setVehicle(opt)}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingTop: 20, paddingBottom: 40 },
  title: { fontSize: 24, fontWeight: '800', marginTop: 4 },
  subtitle: { fontSize: 13, marginTop: 4 },
  form: { marginTop: 16 },
  errorBox: { padding: 10, borderRadius: 8, marginBottom: 12 },
  errorText: { fontSize: 12, fontWeight: '700' },
  fieldLabel: { fontSize: 13, fontWeight: '600', marginBottom: 6, flex: 1, flexShrink: 1, paddingRight: 4 },
  dropdownBtn: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 10, borderWidth: 1, marginBottom: 12 },
  dropdownLabel: { fontSize: 14, fontWeight: '700' },
  indicatorBox: { padding: 10, borderRadius: 8, borderWidth: 1, marginVertical: 8, gap: 2 },
  indicatorHeader: { fontSize: 11, fontWeight: '700', marginBottom: 2 },
  fieldHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  gpsBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, flexShrink: 0 },
  gpsText: { fontSize: 12, fontWeight: '700' },
  loginLink: { fontSize: 13, textAlign: 'center' },
});
