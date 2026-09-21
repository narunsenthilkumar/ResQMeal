import React from 'react';
import { View, StyleSheet, Modal, Image, TouchableOpacity, Text } from 'react-native';
import { X } from 'lucide-react-native';

interface FullScreenImageViewerProps {
  visible: boolean;
  imageUrl: string | null;
  onClose: () => void;
}

export const FullScreenImageViewer: React.FC<FullScreenImageViewerProps> = ({
  visible,
  imageUrl,
  onClose,
}) => {
  if (!visible || !imageUrl) return null;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <TouchableOpacity style={styles.closeBtn} onPress={onClose} activeOpacity={0.8}>
          <X size={26} color="#FFFFFF" />
        </TouchableOpacity>

        <View style={styles.imageWrapper}>
          <Image source={{ uri: imageUrl }} style={styles.fullImage} resizeMode="contain" />
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: '#000000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeBtn: {
    position: 'absolute',
    top: 48,
    right: 20,
    zIndex: 10,
    padding: 10,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 20,
  },
  imageWrapper: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullImage: {
    width: '100%',
    height: '90%',
  },
});
