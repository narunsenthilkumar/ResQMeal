import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, Platform } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { Button } from '../common/Button';
import { Camera, X, RefreshCw, AlertCircle } from 'lucide-react-native';

interface WebCameraModalProps {
  visible: boolean;
  onClose: () => void;
  onCapture: (dataUrl: string) => void;
}

export const WebCameraModal: React.FC<WebCameraModalProps> = ({ visible, onClose, onCapture }) => {
  const { colors } = useTheme();
  const videoRef = useRef<any>(null);
  const [stream, setStream] = useState<any>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isInitializing, setIsInitializing] = useState<boolean>(false);

  useEffect(() => {
    if (visible && Platform.OS === 'web') {
      startWebcam();
    } else {
      stopWebcam();
    }
    return () => {
      stopWebcam();
    };
  }, [visible]);

  const startWebcam = async () => {
    setIsInitializing(true);
    setCameraError(null);
    try {
      if (typeof navigator !== 'undefined' && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
          audio: false,
        });
        setStream(mediaStream);
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
          videoRef.current.play().catch(() => {});
        }
      } else {
        throw new Error('Webcam API (getUserMedia) is not supported in this browser.');
      }
    } catch (err: any) {
      console.warn('Webcam Access Error:', err);
      setCameraError(
        err?.message || 'Unable to access device webcam. Please check browser camera permissions.'
      );
    } finally {
      setIsInitializing(false);
    }
  };

  const stopWebcam = () => {
    if (stream) {
      try {
        stream.getTracks().forEach((track: any) => track.stop());
      } catch (e) {}
      setStream(null);
    }
  };

  const handleSnapPhoto = () => {
    if (!videoRef.current) return;
    try {
      const video = videoRef.current;
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        stopWebcam();
        onCapture(dataUrl);
      }
    } catch (err) {
      console.error('Failed to capture frame from webcam:', err);
    }
  };

  const handleCloseModal = () => {
    stopWebcam();
    onClose();
  };

  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={handleCloseModal}>
      <View style={styles.overlay}>
        <View style={[styles.container, { backgroundColor: colors.surfaceContainer, borderColor: colors.outlineVariant }]}>
          <View style={styles.header}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Camera size={20} color={colors.primary} />
              <Text style={[styles.title, { color: colors.onSurface }]}>Live Web Camera</Text>
            </View>
            <TouchableOpacity onPress={handleCloseModal}>
              <X size={20} color={colors.onSurfaceVariant} />
            </TouchableOpacity>
          </View>

          {cameraError ? (
            <View style={[styles.errorCard, { backgroundColor: colors.errorContainer }]}>
              <AlertCircle size={28} color={colors.onErrorContainer} />
              <Text style={[styles.errorTitle, { color: colors.onErrorContainer }]}>Camera Access Denied</Text>
              <Text style={[styles.errorSub, { color: colors.onErrorContainer }]}>{cameraError}</Text>
              <Button title="Retry Camera" variant="outline" onPress={startWebcam} style={{ marginTop: 12 }} />
            </View>
          ) : (
            <View style={styles.viewfinderBox}>
              {/* HTML5 Video Element for Web camera stream */}
              {Platform.OS === 'web' ? (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    borderRadius: 12,
                    backgroundColor: '#000000',
                  }}
                />
              ) : null}

              {isInitializing && (
                <View style={styles.loadingOverlay}>
                  <Text style={{ color: '#FFFFFF', fontWeight: '700' }}>Initializing Camera...</Text>
                </View>
              )}
            </View>
          )}

          {!cameraError && (
            <View style={styles.controlsRow}>
              <TouchableOpacity
                style={[styles.snapButton, { backgroundColor: colors.primary }]}
                onPress={handleSnapPhoto}
                disabled={isInitializing}
              >
                <View style={styles.innerSnapCircle} />
              </TouchableOpacity>
              <Text style={[styles.snapHint, { color: colors.onSurfaceVariant }]}>Tap circle to capture photo</Text>
            </View>
          )}

          <Button title="Cancel" variant="outline" onPress={handleCloseModal} style={{ marginTop: 12 }} />
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', justifyContent: 'center', alignItems: 'center', padding: 16 },
  container: { width: '100%', maxWidth: 480, borderRadius: 20, borderWidth: 1, padding: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  title: { fontSize: 18, fontWeight: '800' },
  viewfinderBox: {
    height: 300,
    width: '100%',
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: '#000000',
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingOverlay: { position: 'absolute', backgroundColor: 'rgba(0,0,0,0.6)', padding: 16, borderRadius: 8 },
  controlsRow: { alignItems: 'center', marginVertical: 14 },
  snapButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 4,
    elevation: 4,
  },
  innerSnapCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  snapHint: { fontSize: 12, fontWeight: '600', marginTop: 6 },
  errorCard: { padding: 20, borderRadius: 12, alignItems: 'center' },
  errorTitle: { fontSize: 16, fontWeight: '800', marginTop: 8 },
  errorSub: { fontSize: 12, textAlign: 'center', marginTop: 4 },
});
