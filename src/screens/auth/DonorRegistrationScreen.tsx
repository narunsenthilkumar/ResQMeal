import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Badge } from '../../components/common/Badge';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { authValidation } from '../../utils/authValidation';
import { ImagePickerModal } from '../../components/modals/ImagePickerModal';
import { DropdownPickerModal, DropdownOption } from '../../components/modals/DropdownPickerModal';
import { MapPin, Upload, Image as ImageIcon, CheckCircle } from 'lucide-react-native';

const BUSINESS_TYPES: DropdownOption[] = [
  { id: 'supermarket', label: 'Supermarket & Retail Grocery', subtitle: 'Packaged & Fresh Produce Surplus', icon: '🛒' },
  { id: 'restaurant', label: 'Restaurant & Bistro', subtitle: 'Prepared Meals & Buffets', icon: '🍽️' },
  { id: 'hotel', label: 'Hotel & Banquet Facility', subtitle: 'Large Event Food Surplus', icon: '🏨' },
  { id: 'bakery', label: 'Bakery & Cafe', subtitle: 'Breads, Pastries & Baked Goods', icon: '🥐' },
  { id: 'wedding_hall', label: 'Wedding & Event Catering', subtitle: 'Bulk Event Prep', icon: '💒' },
  { id: 'household', label: 'Community Household Donor', subtitle: 'Home Surplus Meals', icon: '🏠' },
];

export const DonorRegistrationScreen = ({ navigation }: any) => {
  const { colors } = useTheme();
  const { register, isLoading } = useAuth();

  const [name, setName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [businessType, setBusinessType] = useState<DropdownOption>(BUSINESS_TYPES[0]);
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [address, setAddress] = useState('');
  const [license, setLicense] = useState('');
  const [logoUri, setLogoUri] = useState<string | null>(null);
  const [idUri, setIdUri] = useState<string | null>(null);

  const [error, setError] = useState('');
  const [isDetectingGps, setIsDetectingGps] = useState(false);
  const [showLogoPicker, setShowLogoPicker] = useState(false);
  const [showIdPicker, setShowIdPicker] = useState(false);
  const [showTypeDropdown, setShowTypeDropdown] = useState(false);

  const passVal = authValidation.validatePassword(password);

  const handleDetectGps = () => {
    setIsDetectingGps(true);
    setTimeout(() => {
      setAddress('Current GPS: 37.7749° N, 122.4194° W (Downtown)');
      setIsDetectingGps(false);
    }, 1000);
  };

  const handleSubmit = async () => {
    const normalizedEmail = authValidation.normalizeEmail(email);

    if (!name.trim()) {
      setError('Please enter your full name.');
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
      await register('donor', normalizedEmail, password, {
        name: name.trim(),
        businessName: businessName.trim() || name.trim(),
        businessType: businessType.id as any,
        address: address.trim(),
        phone: phone.trim(),
        licenseNumber: license.trim(),
      });

      navigation.replace('DonorTabs');
    } catch (err: any) {
      const friendlyMsg = authValidation.getFirebaseErrorMessage(err);
      setError(friendlyMsg);
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Card variant="glass">
        <Badge label="DONOR REGISTRATION" type="success" />
        <Text style={[styles.title, { color: colors.onSurface }]}>Create Donor Account</Text>
        <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>
          Register your establishment with Firebase Authentication & rescue food.
        </Text>
      </Card>

      <Card variant="container" style={styles.form}>
        {error ? (
          <View style={[styles.errorBox, { backgroundColor: colors.errorContainer }]}>
            <Text style={[styles.errorText, { color: colors.onErrorContainer }]}>{error}</Text>
          </View>
        ) : null}

        <Input
          label="Full Name *"
          placeholder="e.g. Sarah Connor"
          value={name}
          onChangeText={(val) => { setName(val); setError(''); }}
        />

        <Input
          label="Business / Establishment Name"
          placeholder="e.g. Metro Fresh Market"
          value={businessName}
          onChangeText={(val) => { setBusinessName(val); setError(''); }}
        />

        <Text style={[styles.fieldLabel, { color: colors.onSurface, marginTop: 8 }]}>Business Category</Text>
        <TouchableOpacity
          style={[styles.dropdownBtn, { backgroundColor: colors.surfaceContainerHighest, borderColor: colors.outlineVariant }]}
          onPress={() => setShowTypeDropdown(true)}
        >
          <Text style={{ fontSize: 18, marginRight: 8 }}>{businessType.icon}</Text>
          <View style={{ flex: 1 }}>
            <Text style={[styles.dropdownLabel, { color: colors.onSurface }]}>{businessType.label}</Text>
            <Text style={{ fontSize: 11, color: colors.onSurfaceVariant }}>{businessType.subtitle}</Text>
          </View>
          <Text style={{ color: colors.primary, fontWeight: '700' }}>Change</Text>
        </TouchableOpacity>

        <Input
          label="Email Address *"
          placeholder="donor@establishment.com"
          value={email}
          onChangeText={(val) => { setEmail(val); setError(''); }}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <Input
          label="Phone Number"
          placeholder="+1 (555) 019-2834"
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
          <Text style={[styles.fieldLabel, { color: colors.onSurface }]}>Establishment Address & GPS 📍</Text>
          <TouchableOpacity style={styles.gpsBtn} onPress={handleDetectGps}>
            <MapPin size={14} color={colors.primary} />
            <Text style={[styles.gpsText, { color: colors.primary }]}>
              {isDetectingGps ? 'Detecting GPS...' : 'Detect GPS'}
            </Text>
          </TouchableOpacity>
        </View>

        <Input
          label=""
          placeholder="e.g. 742 Evergreen Terrace, Downtown"
          value={address}
          onChangeText={setAddress}
        />

        <Input
          label="Food Safety License / Permit #"
          placeholder="e.g. FSSAI-2026-99182"
          value={license}
          onChangeText={setLicense}
        />

        <Button
          title="Create Donor Account"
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
        visible={showTypeDropdown}
        onClose={() => setShowTypeDropdown(false)}
        title="Select Business Category"
        options={BUSINESS_TYPES}
        selectedValue={businessType.id}
        onSelect={(opt) => setBusinessType(opt)}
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
