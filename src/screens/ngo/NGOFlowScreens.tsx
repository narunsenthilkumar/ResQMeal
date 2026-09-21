import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Input } from '../../components/common/Input';
import { useTheme } from '../../context/ThemeContext';
import { ImagePickerModal } from '../../components/modals/ImagePickerModal';
import { SPACING } from '../../theme/theme';

export const NGOSiteDetailsScreen = ({ navigation }: any) => {
  const { colors } = useTheme();
  const [address, setAddress] = useState('1088 Howard Street, Downtown');
  const [capacity, setCapacity] = useState('500 Meals/Day');
  const [contact, setContact] = useState('+1 (555) 890-1928');

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Card variant="glass">
        <Badge label="FACILITY PROFILE" type="info" />
        <Text style={[styles.title, { color: colors.onSurface }]}>Shelter Site Details</Text>
        <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>Enter receiving facility location & cold storage capacity</Text>
      </Card>

      <Card variant="container" style={{ marginTop: SPACING.md }}>
        <Input label="Facility Street Address" value={address} onChangeText={setAddress} />
        <Input label="Daily Meal Distribution Capacity" value={capacity} onChangeText={setCapacity} />
        <Input label="Site Supervisor Contact Phone" value={contact} onChangeText={setContact} />

        <Button
          title="Save & Proceed to Verification Upload"
          variant="primary"
          onPress={() => navigation.navigate('NGODocumentUpload')}
          style={{ marginTop: SPACING.md }}
        />
      </Card>
    </ScrollView>
  );
};

export const NGODocumentUploadScreen = ({ navigation }: any) => {
  const { colors } = useTheme();
  const [taxDoc, setTaxDoc] = useState<string | null>(null);
  const [healthDoc, setHealthDoc] = useState<string | null>(null);
  const [showPicker, setShowPicker] = useState(false);
  const [activeType, setActiveType] = useState<'tax' | 'health'>('tax');

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Card variant="glass">
        <Badge label="COMPLIANCE AUDIT" type="warning" />
        <Text style={[styles.title, { color: colors.onSurface }]}>Compliance Documents</Text>
        <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>Upload 80G tax exemption permit & health department clearance</Text>
      </Card>

      <Card variant="container" style={{ marginTop: SPACING.md }}>
        <Text style={[styles.uploadText, { color: colors.onSurface }]}>1. 80G Tax Exemption Certificate 📄</Text>
        <Button
          title={taxDoc ? '80G Tax Document Uploaded ✓' : 'Upload 80G Tax PDF / Photo'}
          variant={taxDoc ? 'ai' : 'outline'}
          onPress={() => {
            setActiveType('tax');
            setShowPicker(true);
          }}
          style={{ marginVertical: SPACING.xs }}
        />

        <Text style={[styles.uploadText, { color: colors.onSurface, marginTop: SPACING.md }]}>2. Health & Hygiene Permit 🛡️</Text>
        <Button
          title={healthDoc ? 'Health Permit Uploaded ✓' : 'Upload Health Clearance Certificate'}
          variant={healthDoc ? 'ai' : 'outline'}
          onPress={() => {
            setActiveType('health');
            setShowPicker(true);
          }}
          style={{ marginVertical: SPACING.xs }}
        />

        <Button
          title="Submit Application for Review"
          variant="primary"
          onPress={() => navigation.navigate('NGOReviewApplication')}
          style={{ marginTop: SPACING.lg }}
        />
      </Card>

      <ImagePickerModal
        visible={showPicker}
        onClose={() => setShowPicker(false)}
        onSelectImage={(uri) => {
          if (activeType === 'tax') setTaxDoc(uri);
          else setHealthDoc(uri);
        }}
        title="Upload Compliance Certificate"
      />
    </ScrollView>
  );
};

export const NGOReviewApplicationScreen = ({ navigation }: any) => {
  const { colors } = useTheme();

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Card variant="glass">
        <Badge label="APPLICATION SUMMARY" type="info" />
        <Text style={[styles.title, { color: colors.onSurface }]}>Review Submission</Text>
        <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>Verify shelter details prior to admin audit</Text>
      </Card>

      <Card variant="container" style={{ marginTop: SPACING.md }}>
        <Text style={[styles.reviewLabel, { color: colors.onSurfaceVariant }]}>Organization Name</Text>
        <Text style={[styles.reviewVal, { color: colors.onSurface }]}>Hope Shelter Express</Text>

        <Text style={[styles.reviewLabel, { color: colors.onSurfaceVariant }]}>Address</Text>
        <Text style={[styles.reviewVal, { color: colors.onSurface }]}>1088 Howard Street, Downtown</Text>

        <Text style={[styles.reviewLabel, { color: colors.onSurfaceVariant }]}>Audit Status</Text>
        <Badge label="READY FOR SUBMISSION" type="warning" style={{ marginTop: 4 }} />

        <Button
          title="Confirm & Submit to Verification Queue"
          variant="primary"
          onPress={() => navigation.navigate('VerificationPending')}
          style={{ marginTop: SPACING.lg }}
        />
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: SPACING.md, paddingTop: SPACING.xl },
  title: { fontSize: 24, fontWeight: '700', marginTop: SPACING.xs },
  subtitle: { fontSize: 13, marginTop: 4 },
  uploadText: { fontSize: 14, fontWeight: '600' },
  reviewLabel: { fontSize: 12, marginTop: SPACING.sm },
  reviewVal: { fontSize: 16, fontWeight: '600', marginTop: 2 },
});
