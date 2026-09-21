import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ScrollView, ActivityIndicator } from 'react-native';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { useTheme } from '../../context/ThemeContext';
import { useAIFoodScanner } from '../../hooks/useAIFoodScanner';
import { ImagePickerModal } from '../../components/modals/ImagePickerModal';
import { Camera, Upload, Sparkles } from 'lucide-react-native';

export const AIFoodScannerScreen = ({ navigation }: any) => {
  const { colors } = useTheme();
  const { isScanning, scanFoodImage } = useAIFoodScanner();
  const [selectedImage, setSelectedImage] = useState<string | null>(
    'https://images.unsplash.com/photo-1509722747041-616f39b57569?q=80&w=600'
  );
  const [showPicker, setShowPicker] = useState(false);

  const handleRunScan = async () => {
    if (!selectedImage) return;
    const result = await scanFoodImage(selectedImage);
    if (result) {
      navigation.navigate('FoodAnalysisResult', { analysis: result });
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Card variant="glass">
        <Badge label="AI VISION SCANNER" type="ai" />
        <Text style={[styles.title, { color: colors.onSurface }]}>Scan Food Freshness</Text>
        <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>Gemini AI analyzes freshness, shelf life window & safety compliance</Text>
      </Card>

      <Card variant="container" style={styles.viewfinderCard}>
        <View style={[styles.cameraBox, { backgroundColor: colors.surfaceContainerLow, borderColor: colors.glassBorder }]}>
          {selectedImage ? (
            <Image source={{ uri: selectedImage }} style={styles.previewImage} />
          ) : (
            <View style={styles.placeholderBox}>
              <Camera size={48} color={colors.onSurfaceVariant} />
              <Text style={[styles.placeholderText, { color: colors.onSurfaceVariant }]}>Position food inside frame</Text>
            </View>
          )}

          {isScanning && (
            <View style={styles.scanningOverlay}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={[styles.scanningText, { color: colors.primaryFixed }]}>Gemini AI Analyzing Freshness...</Text>
            </View>
          )}
        </View>

        {/* Take Photo / Upload Photo Button Row */}
        <View style={styles.pickerBtnRow}>
          <Button
            title="Take Photo"
            variant="outline"
            icon={<Camera size={16} color={colors.onSurface} />}
            onPress={() => setShowPicker(true)}
            style={{ flex: 1 }}
          />
          <Button
            title="Upload Photo"
            variant="outline"
            icon={<Upload size={16} color={colors.onSurface} />}
            onPress={() => setShowPicker(true)}
            style={{ flex: 1 }}
          />
        </View>

        <View style={styles.actionRow}>
          <TouchableOpacity
            style={[styles.sampleChip, { backgroundColor: colors.surfaceContainerHighest }]}
            onPress={() => setSelectedImage('https://images.unsplash.com/photo-1509722747041-616f39b57569?q=80&w=600')}
          >
            <Text style={[styles.sampleChipText, { color: colors.onSurface }]}>Sample 1: Bakery 🥐</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.sampleChip, { backgroundColor: colors.surfaceContainerHighest }]}
            onPress={() => setSelectedImage('https://images.unsplash.com/photo-1540420773420-3366772f4999?q=80&w=600')}
          >
            <Text style={[styles.sampleChipText, { color: colors.onSurface }]}>Sample 2: Meals 🍱</Text>
          </TouchableOpacity>
        </View>

        <Button
          title={isScanning ? 'Analyzing Image...' : 'Run Gemini AI Safety Scan'}
          variant="ai"
          icon={<Sparkles size={16} color={colors.onPrimaryContainer} />}
          onPress={handleRunScan}
          isLoading={isScanning}
          style={{ marginTop: 16 }}
        />
      </Card>

      <ImagePickerModal
        visible={showPicker}
        onClose={() => setShowPicker(false)}
        onSelectImage={(uri) => setSelectedImage(uri)}
        title="Capture or Pick Food Image"
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingTop: 20 },
  title: { fontSize: 24, fontWeight: '800', marginTop: 4 },
  subtitle: { fontSize: 13, marginTop: 4 },
  viewfinderCard: { marginTop: 16 },
  cameraBox: {
    height: 220,
    borderRadius: 12,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  previewImage: { width: '100%', height: '100%' },
  placeholderBox: { alignItems: 'center' },
  placeholderText: { fontSize: 13, marginTop: 8 },
  scanningOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(11, 19, 38, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanningText: { fontSize: 14, fontWeight: '700', marginTop: 12 },
  pickerBtnRow: { flexDirection: 'row', gap: 10, marginTop: 12 },
  actionRow: { flexDirection: 'row', justifyContent: 'space-around', marginTop: 12 },
  sampleChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16 },
  sampleChipText: { fontSize: 12, fontWeight: '600' },
});
