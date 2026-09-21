import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { Button } from '../common/Button';
import { AlertTriangle } from 'lucide-react-native';

interface ConfirmDialogModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  isDanger?: boolean;
}

export const ConfirmDialogModal: React.FC<ConfirmDialogModalProps> = ({
  visible,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm Action',
  cancelText = 'Cancel',
  isDanger = true,
}) => {
  const { colors } = useTheme();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={[styles.dialog, { backgroundColor: colors.surfaceContainer, borderColor: colors.outlineVariant }]}>
          <View style={[styles.iconCircle, { backgroundColor: isDanger ? colors.errorContainer : colors.primaryContainer }]}>
            <AlertTriangle size={24} color={isDanger ? colors.onErrorContainer : colors.onPrimaryContainer} />
          </View>

          <Text style={[styles.title, { color: colors.onSurface }]}>{title}</Text>
          <Text style={[styles.message, { color: colors.onSurfaceVariant }]}>{message}</Text>

          <View style={styles.btnRow}>
            <Button title={cancelText} variant="outline" onPress={onClose} style={{ flex: 1 }} />
            <Button
              title={confirmText}
              variant={isDanger ? 'danger' : 'primary'}
              onPress={() => {
                onConfirm();
                onClose();
              }}
              style={{ flex: 1 }}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.65)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  dialog: { width: '100%', borderRadius: 20, borderWidth: 1, padding: 20, alignItems: 'center' },
  iconCircle: { width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  title: { fontSize: 18, fontWeight: '800', textAlign: 'center' },
  message: { fontSize: 13, textAlign: 'center', marginTop: 6, marginBottom: 20, lineHeight: 18 },
  btnRow: { flexDirection: 'row', gap: 10, width: '100%' },
});
