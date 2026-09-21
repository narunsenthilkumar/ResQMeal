import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Image,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { X, Send, Image as ImageIcon } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';

interface ChatImagePreviewProps {
  visible: boolean;
  imageUri: string | null;
  onClose: () => void;
  onSend: (caption: string) => Promise<void>;
  isUploading: boolean;
  uploadStatusText?: string;
}

export const ChatImagePreview: React.FC<ChatImagePreviewProps> = ({
  visible,
  imageUri,
  onClose,
  onSend,
  isUploading,
  uploadStatusText,
}) => {
  const { colors, isDarkMode } = useTheme();
  const [caption, setCaption] = useState('');

  if (!visible || !imageUri) return null;

  const handleSendPress = async () => {
    if (isUploading) return;
    await onSend(caption.trim());
    setCaption('');
  };

  const handleClose = () => {
    if (isUploading) return;
    setCaption('');
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={handleClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.overlay}
      >
        <View style={[styles.container, { backgroundColor: isDarkMode ? '#182229' : '#FFFFFF' }]}>
          {/* Header */}
          <View style={[styles.header, { borderBottomColor: isDarkMode ? '#2A3942' : '#E2E8F0' }]}>
            <View style={styles.headerLeft}>
              <ImageIcon size={20} color={isDarkMode ? '#38BDF8' : '#0288D1'} />
              <Text style={[styles.title, { color: isDarkMode ? '#E9EDEF' : '#0F172A' }]}>
                Image Preview
              </Text>
            </View>
            <TouchableOpacity
              onPress={handleClose}
              disabled={isUploading}
              style={styles.closeBtn}
            >
              <X size={22} color={isDarkMode ? '#8696A0' : '#64748B'} />
            </TouchableOpacity>
          </View>

          {/* Image Container */}
          <View style={styles.imagePreviewWrapper}>
            <Image source={{ uri: imageUri }} style={styles.previewImage} resizeMode="contain" />
          </View>

          {/* Upload Status Overlay */}
          {isUploading && (
            <View style={styles.uploadingBanner}>
              <ActivityIndicator size="small" color="#FFFFFF" />
              <Text style={styles.uploadingText}>
                {uploadStatusText || 'Uploading image to ImgBB...'}
              </Text>
            </View>
          )}

          {/* Caption Input Bar */}
          <View style={[styles.captionRow, { borderTopColor: isDarkMode ? '#2A3942' : '#E2E8F0' }]}>
            <TextInput
              value={caption}
              onChangeText={setCaption}
              placeholder="Add a caption (optional)..."
              placeholderTextColor={isDarkMode ? '#8696A0' : '#94A3B8'}
              style={[
                styles.captionInput,
                {
                  backgroundColor: isDarkMode ? '#2A3942' : '#F1F5F9',
                  color: isDarkMode ? '#E9EDEF' : '#0F172A',
                },
              ]}
              editable={!isUploading}
            />

            <TouchableOpacity
              style={[
                styles.sendBtn,
                {
                  backgroundColor: isUploading ? '#64748B' : '#00A884',
                },
              ]}
              onPress={handleSendPress}
              disabled={isUploading}
              activeOpacity={0.8}
            >
              {isUploading ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Send size={18} color="#FFFFFF" style={{ marginLeft: 2 }} />
              )}
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  container: {
    width: '100%',
    maxHeight: '85%',
    borderRadius: 20,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
  },
  closeBtn: {
    padding: 4,
  },
  imagePreviewWrapper: {
    width: '100%',
    height: 300,
    backgroundColor: '#000000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  uploadingBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: 'rgba(0,168,132,0.9)',
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  uploadingText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  captionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 10,
    borderTopWidth: 1,
  },
  captionInput: {
    flex: 1,
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: Platform.OS === 'ios' ? 10 : 6,
    fontSize: 14,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
