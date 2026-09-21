import React, { useState } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, ActivityIndicator, Alert, Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useTheme } from '../../context/ThemeContext';
import { Button } from '../common/Button';
import { Camera, Image as ImageIcon, X } from 'lucide-react-native';
import { uploadImageToImgBB } from '../../services/imageUploadService';
import { WebCameraModal } from './WebCameraModal';

interface ImagePickerModalProps {
  visible: boolean;
  onClose: () => void;
  onSelectImage: (url: string) => void;
  title?: string;
}

export const ImagePickerModal: React.FC<ImagePickerModalProps> = ({
  visible,
  onClose,
  onSelectImage,
  title = 'Upload Photo or Document',
}) => {
  const { colors } = useTheme();
  const [isUploading, setIsUploading] = useState(false);
  const [showWebCamera, setShowWebCamera] = useState(false);

  const processSelection = async (uri: string) => {
    setIsUploading(true);
    try {
      const hostedUrl = await uploadImageToImgBB(uri);
      onSelectImage(hostedUrl);
      onClose();
    } catch (err: any) {
      console.error('Upload error in modal:', err);
      Alert.alert(
        'Upload Failed',
        err?.message || 'Failed to upload image to ImgBB. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleChooseCamera = async () => {
    if (Platform.OS === 'web') {
      setShowWebCamera(true);
      return;
    }

    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(
          'Permission Required',
          'Camera permission is required to take a photo.',
          [{ text: 'OK' }]
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        quality: 0.7,
        allowsEditing: true,
        aspect: [4, 3],
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        await processSelection(result.assets[0].uri);
      }
    } catch (err: any) {
      console.error('Camera Launch Error:', err);
      Alert.alert('Camera Notice', err?.message || 'Unable to open camera. Please select from gallery.');
    }
  };

  const handleChooseGallery = async () => {
    try {
      if (Platform.OS !== 'web') {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
          Alert.alert(
            'Permission Required',
            'Gallery access permission is required to select photos.',
            [{ text: 'OK' }]
          );
          return;
        }
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.7,
        allowsEditing: Platform.OS !== 'web',
        aspect: [4, 3],
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        await processSelection(result.assets[0].uri);
      }
    } catch (err: any) {
      console.error('Gallery Launch Error:', err);
      Alert.alert('Gallery Notice', err?.message || 'Unable to open photo library.');
    }
  };

  return (
    <>
      <Modal visible={visible && !showWebCamera} transparent animationType="slide" onRequestClose={onClose}>
        <TouchableOpacity activeOpacity={1} style={styles.overlay} onPress={isUploading ? undefined : onClose}>
          <TouchableOpacity
            activeOpacity={1}
            style={[styles.container, { backgroundColor: colors.surfaceContainer, borderColor: colors.outlineVariant }]}
          >
            <View style={styles.header}>
              <Text style={[styles.title, { color: colors.onSurface }]}>{title}</Text>
              <TouchableOpacity onPress={onClose} disabled={isUploading}>
                <X size={20} color={colors.onSurfaceVariant} />
              </TouchableOpacity>
            </View>

            <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>
              Select photo source from your device camera or image gallery:
            </Text>

            {isUploading ? (
              <View style={styles.uploadingBox}>
                <ActivityIndicator size="large" color={colors.primary} />
                <Text style={[styles.uploadingText, { color: colors.onSurface }]}>
                  Uploading image to ImgBB...
                </Text>
              </View>
            ) : (
              <View style={styles.btnRow}>
                <TouchableOpacity
                  style={[styles.optionCard, { backgroundColor: colors.surfaceContainerLow, borderColor: colors.outlineVariant }]}
                  onPress={handleChooseCamera}
                >
                  <Camera size={32} color={colors.primary} />
                  <Text style={[styles.optionTitle, { color: colors.onSurface }]}>Take Photo</Text>
                  <Text style={[styles.optionSub, { color: colors.onSurfaceVariant }]}>Open Device Camera</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.optionCard, { backgroundColor: colors.surfaceContainerLow, borderColor: colors.outlineVariant }]}
                  onPress={handleChooseGallery}
                >
                  <ImageIcon size={32} color={colors.secondary} />
                  <Text style={[styles.optionTitle, { color: colors.onSurface }]}>Choose Gallery</Text>
                  <Text style={[styles.optionSub, { color: colors.onSurfaceVariant }]}>Select from Album</Text>
                </TouchableOpacity>
              </View>
            )}

            <Button title="Cancel" variant="outline" onPress={onClose} disabled={isUploading} style={{ marginTop: 16 }} />
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      <WebCameraModal
        visible={showWebCamera}
        onClose={() => setShowWebCamera(false)}
        onCapture={async (capturedDataUrl) => {
          setShowWebCamera(false);
          await processSelection(capturedDataUrl);
        }}
      />
    </>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  container: { borderTopLeftRadius: 24, borderTopRightRadius: 24, borderWidth: 1, padding: 20, paddingBottom: 32 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 18, fontWeight: '800' },
  subtitle: { fontSize: 13, marginTop: 4, marginBottom: 16 },
  btnRow: { flexDirection: 'row', gap: 12 },
  optionCard: { flex: 1, padding: 16, borderRadius: 12, borderWidth: 1, alignItems: 'center' },
  optionTitle: { fontSize: 14, fontWeight: '700', marginTop: 8 },
  optionSub: { fontSize: 11, marginTop: 2 },
  uploadingBox: { padding: 24, alignItems: 'center', justifyContent: 'center' },
  uploadingText: { fontSize: 14, fontWeight: '700', marginTop: 12 },
});
