import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ActivityIndicator, Alert, Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Camera, Image as ImageIcon, CheckCircle, RefreshCw, XCircle } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import { uploadImageToImgBB } from '../../services/imageUploadService';
import { WebCameraModal } from '../modals/WebCameraModal';

export type UploadState = 'idle' | 'selecting' | 'uploading' | 'success' | 'error';

interface ImagePickerButtonProps {
  label?: string;
  initialImageUrl?: string | null;
  onImageUploaded: (url: string) => void;
  onUploadStateChange?: (isUploading: boolean) => void;
  aspect?: [number, number];
  title?: string;
}

export const ImagePickerButton: React.FC<ImagePickerButtonProps> = ({
  label = 'Food Photo / Document',
  initialImageUrl = null,
  onImageUploaded,
  onUploadStateChange,
  aspect = [4, 3],
}) => {
  const { colors } = useTheme();
  const [selectedUri, setSelectedUri] = useState<string | null>(initialImageUrl);
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(initialImageUrl);
  const [uploadState, setUploadState] = useState<UploadState>(initialImageUrl ? 'success' : 'idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showWebCamera, setShowWebCamera] = useState<boolean>(false);

  const updateState = (state: UploadState) => {
    setUploadState(state);
    if (onUploadStateChange) {
      onUploadStateChange(state === 'uploading' || state === 'selecting');
    }
  };

  const processAndUploadImage = async (uri: string) => {
    setSelectedUri(uri);
    setErrorMessage(null);
    updateState('uploading');

    try {
      const hostedUrl = await uploadImageToImgBB(uri);
      setUploadedUrl(hostedUrl);
      updateState('success');
      onImageUploaded(hostedUrl);
    } catch (err: any) {
      console.error('Image upload failed:', err);
      setErrorMessage(err?.message || 'Image upload failed. Please check your connection and try again.');
      updateState('error');
    }
  };

  const handleTakePhoto = async () => {
    setErrorMessage(null);

    if (Platform.OS === 'web') {
      setShowWebCamera(true);
      return;
    }

    try {
      updateState('selecting');
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(
          'Permission Required',
          'Camera permission is required to take a food photo.',
          [{ text: 'OK' }]
        );
        setErrorMessage('Camera permission is required to take a food photo.');
        updateState('error');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        quality: 0.7,
        allowsEditing: true,
        aspect,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const uri = result.assets[0].uri;
        await processAndUploadImage(uri);
      } else {
        updateState(selectedUri ? (uploadedUrl ? 'success' : 'idle') : 'idle');
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to open camera');
      updateState('error');
    }
  };

  const handleChooseGallery = async () => {
    try {
      setErrorMessage(null);
      updateState('selecting');

      if (Platform.OS !== 'web') {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
          Alert.alert(
            'Permission Required',
            'Gallery access permission is required to select photos.',
            [{ text: 'OK' }]
          );
          setErrorMessage('Gallery access permission is required to select photos.');
          updateState('error');
          return;
        }
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.7,
        allowsEditing: Platform.OS !== 'web',
        aspect,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const uri = result.assets[0].uri;
        await processAndUploadImage(uri);
      } else {
        updateState(selectedUri ? (uploadedUrl ? 'success' : 'idle') : 'idle');
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to select image from gallery');
      updateState('error');
    }
  };

  const handleRetry = () => {
    if (selectedUri) {
      processAndUploadImage(selectedUri);
    } else {
      handleTakePhoto();
    }
  };

  return (
    <View style={styles.wrapper}>
      {label && <Text style={[styles.label, { color: colors.onSurface }]}>{label}</Text>}

      {/* Preview Card */}
      {selectedUri ? (
        <View style={[styles.previewContainer, { borderColor: colors.outlineVariant, backgroundColor: colors.surfaceContainerLow }]}>
          <Image source={{ uri: selectedUri }} style={styles.previewImage} resizeMode="cover" />

          {uploadState === 'uploading' && (
            <View style={styles.overlayLoading}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={[styles.statusText, { color: '#FFFFFF' }]}>Uploading image to ImgBB...</Text>
            </View>
          )}

          {uploadState === 'success' && (
            <View style={[styles.badgeSuccess, { backgroundColor: colors.primaryContainer }]}>
              <CheckCircle size={14} color={colors.primary} />
              <Text style={[styles.badgeSuccessText, { color: colors.onPrimaryContainer }]}>Image uploaded successfully</Text>
            </View>
          )}
        </View>
      ) : null}

      {/* Status Messages */}
      {uploadState === 'error' && (
        <View style={[styles.errorBox, { backgroundColor: colors.errorContainer }]}>
          <XCircle size={16} color={colors.onErrorContainer} />
          <Text style={[styles.errorText, { color: colors.onErrorContainer }]}>
            ✕ {errorMessage || 'Image upload failed'}
          </Text>
          <TouchableOpacity style={[styles.retryBtn, { backgroundColor: colors.error }]} onPress={handleRetry}>
            <RefreshCw size={12} color={colors.onError} />
            <Text style={[styles.retryBtnText, { color: colors.onError }]}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Control Action Buttons */}
      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={[
            styles.actionBtn,
            {
              backgroundColor: colors.surfaceContainerHigh,
              borderColor: colors.outlineVariant,
              opacity: uploadState === 'uploading' ? 0.6 : 1,
            },
          ]}
          onPress={handleTakePhoto}
          disabled={uploadState === 'uploading'}
        >
          <Camera size={18} color={colors.primary} />
          <Text style={[styles.btnText, { color: colors.onSurface }]}>Take Photo</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.actionBtn,
            {
              backgroundColor: colors.surfaceContainerHigh,
              borderColor: colors.outlineVariant,
              opacity: uploadState === 'uploading' ? 0.6 : 1,
            },
          ]}
          onPress={handleChooseGallery}
          disabled={uploadState === 'uploading'}
        >
          <ImageIcon size={18} color={colors.secondary} />
          <Text style={[styles.btnText, { color: colors.onSurface }]}>Choose from Gallery</Text>
        </TouchableOpacity>
      </View>

      <WebCameraModal
        visible={showWebCamera}
        onClose={() => setShowWebCamera(false)}
        onCapture={async (capturedDataUrl) => {
          setShowWebCamera(false);
          await processAndUploadImage(capturedDataUrl);
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: { marginVertical: 8 },
  label: { fontSize: 13, fontWeight: '700', marginBottom: 6 },
  previewContainer: {
    height: 160,
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
    marginBottom: 8,
  },
  previewImage: { width: '100%', height: '100%' },
  overlayLoading: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  statusText: { fontSize: 13, fontWeight: '700', marginTop: 8 },
  badgeSuccess: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  badgeSuccessText: { fontSize: 12, fontWeight: '700' },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    borderRadius: 8,
    marginBottom: 8,
  },
  errorText: { flex: 1, fontSize: 12, fontWeight: '600' },
  retryBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  retryBtnText: { fontSize: 11, fontWeight: '700' },
  buttonRow: { flexDirection: 'row', gap: 10 },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  btnText: { fontSize: 13, fontWeight: '700' },
});
