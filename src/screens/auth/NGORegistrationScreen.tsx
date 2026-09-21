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

const NGO_SECTORS: DropdownOption[] = [
  { id: 'shelter', label: 'Homeless Shelter & Refuge', subtitle: 'Overnight & Daily Meal Service', icon: '🏚️' },
  { id: 'soup_kitchen', label: 'Community Soup Kitchen', subtitle: 'Free Walk-in Portion Service', icon: '🍲' },
  { id: 'senior_care', label: 'Senior Citizen Care Home', subtitle: 'Nutritional Care for Elderly', icon: '👵' },
  { id: 'orphanage', label: 'Children Center & Orphanage', subtitle: 'Youth & Orphan Care', icon: '👶' },
  { id: 'disaster_relief', label: 'Disaster Relief Foundation', subtitle: 'Emergency Feeding', icon: '🚨' },
  { id: 'school_meals', label: 'School Meal Foundation', subtitle: 'Free Student Breakfast/Lunch', icon: '🏫' },
];

export const NGORegistrationScreen = ({ navigation }: any) => {
  const { colors } = useTheme();
  const { register, isLoading } = useAuth();

  const [contactName, setContactName] = useState('');
  const [orgName, setOrgName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [taxId, setTaxId] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [ngoSector, setNgoSector] = useState<DropdownOption>(NGO_SECTORS[0]);
  const [capacity, setCapacity] = useState('500');
  const [address, setAddress] = useState('');

  const [error, setError] = useState('');
  const [isDetectingGps, setIsDetectingGps] = useState(false);
  const [showSectorDropdown, setShowSectorDropdown] = useState(false);

  const passVal = authValidation.validatePassword(password);

  const handleDetectGps = () => {
    setIsDetectingGps(true);
    setTimeout(() => {
      setAddress('Current GPS: 37.7812° N, 122.4089° W (West Side Haven)');
      setIsDetectingGps(false);
    }, 1000);
  };

  const handleSubmit = async () => {
    const normalizedEmail = authValidation.normalizeEmail(email);

    if (!contactName.trim()) {
      setError('Please enter contact person name.');
      return;
    }
    if (!orgName.trim()) {
      setError('Please enter Organization Legal Name.');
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
      await register('ngo', normalizedEmail, password, {
        name: contactName.trim(),
        organizationName: orgName.trim(),
        taxId: taxId.trim(),
        registrationNumber: registrationNumber.trim(),
        phone: phone.trim(),
        address: address.trim(),
        capacityPerDay: parseInt(capacity) || 500,
        verificationStatus: 'pending',
        isVerified: false,
      });

      navigation.navigate('VerificationPending');
    } catch (err: any) {
      const friendlyMsg = authValidation.getFirebaseErrorMessage(err);
      setError(friendlyMsg);
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Card variant="glass">
        <Badge label="RELIEF & NGO SECTOR ONBOARDING" type="info" />
        <Text style={[styles.title, { color: colors.onSurface }]}>Register Relief NGO</Text>
        <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>
          Create your Firebase authenticated profile to receive surplus food allocations.
        </Text>
      </Card>

      <Card variant="container" style={styles.form}>
        {error ? (
          <View style={[styles.errorBox, { backgroundColor: colors.errorContainer }]}>
            <Text style={[styles.errorText, { color: colors.onErrorContainer }]}>{error}</Text>
          </View>
        ) : null}

        <Input
          label="Contact Person Name *"
          placeholder="e.g. Michael Scott"
          value={contactName}
          onChangeText={(val) => { setContactName(val); setError(''); }}
        />

        <Input
          label="Organization Legal Name *"
          placeholder="e.g. Hope Shelter Foundation"
          value={orgName}
          onChangeText={(val) => { setOrgName(val); setError(''); }}
        />

        <Text style={[styles.fieldLabel, { color: colors.onSurface, marginTop: 8 }]}>Relief Sector Type</Text>
        <TouchableOpacity
          style={[styles.dropdownBtn, { backgroundColor: colors.surfaceContainerHighest, borderColor: colors.outlineVariant }]}
          onPress={() => setShowSectorDropdown(true)}
        >
          <Text style={{ fontSize: 18, marginRight: 8 }}>{ngoSector.icon}</Text>
          <View style={{ flex: 1 }}>
            <Text style={[styles.dropdownLabel, { color: colors.onSurface }]}>{ngoSector.label}</Text>
            <Text style={{ fontSize: 11, color: colors.onSurfaceVariant }}>{ngoSector.subtitle}</Text>
          </View>
          <Text style={{ color: colors.primary, fontWeight: '700' }}>Change</Text>
        </TouchableOpacity>

        <Input
          label="Email Address *"
          placeholder="contact@hopeshelter.org"
          value={email}
          onChangeText={(val) => { setEmail(val); setError(''); }}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <Input
          label="Phone Number *"
          placeholder="+1 (555) 321-9988"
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

        {/* Live Password Strength Indicator */}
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

        <Input
          label="Tax Exemption / 501(c)(3) ID #"
          placeholder="e.g. TX-9948102"
          value={taxId}
          onChangeText={setTaxId}
        />

        <Input
          label="NGO Registration Number"
          placeholder="e.g. NGO-2024-884"
          value={registrationNumber}
          onChangeText={setRegistrationNumber}
        />

        <Input
          label="Daily Serving Meal Capacity (Portions)"
          placeholder="e.g. 500"
          value={capacity}
          onChangeText={setCapacity}
          keyboardType="numeric"
        />

        <View style={styles.fieldHeaderRow}>
          <Text style={[styles.fieldLabel, { color: colors.onSurface }]}>Shelter / Kitchen Address 📍</Text>
          <TouchableOpacity style={styles.gpsBtn} onPress={handleDetectGps}>
            <MapPin size={14} color={colors.primary} />
            <Text style={[styles.gpsText, { color: colors.primary }]}>
              {isDetectingGps ? 'Detecting GPS...' : 'Detect GPS'}
            </Text>
          </TouchableOpacity>
        </View>

        <Input
          label=""
          placeholder="e.g. 1088 Howard Street, Bay Area"
          value={address}
          onChangeText={setAddress}
        />

        <Button
          title="Create NGO Account"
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
        visible={showSectorDropdown}
        onClose={() => setShowSectorDropdown(false)}
        title="Select Relief Sector Category"
        options={NGO_SECTORS}
        selectedValue={ngoSector.id}
        onSelect={(opt) => setNgoSector(opt)}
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
