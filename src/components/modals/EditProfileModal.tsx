import React, { useState } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, ScrollView, Image } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { Input } from '../common/Input';
import { Button } from '../common/Button';
import { X, Camera } from 'lucide-react-native';
import { ImagePickerModal } from './ImagePickerModal';

interface EditProfileModalProps {
  visible: boolean;
  onClose: () => void;
}

export const EditProfileModal: React.FC<EditProfileModalProps> = ({ visible, onClose }) => {
  const { colors } = useTheme();
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '+1 (555) 019-2834');
  const [avatar, setAvatar] = useState(user?.avatarUrl || user?.profileImageUrl || '');
  const [showImagePicker, setShowImagePicker] = useState(false);

  const handleSave = () => {
    updateProfile({
      name,
      phone,
      avatarUrl: avatar,
      profileImageUrl: avatar,
    });
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={[styles.container, { backgroundColor: colors.surfaceContainer, borderColor: colors.outlineVariant }]}>
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.onSurface }]} numberOfLines={1} ellipsizeMode="tail">
              Edit Profile Details
            </Text>
            <TouchableOpacity onPress={onClose}>
              <X size={20} color={colors.onSurfaceVariant} />
            </TouchableOpacity>
          </View>

          <ScrollView style={{ marginTop: 12 }}>
            <View style={{ alignItems: 'center', marginVertical: 12 }}>
              <TouchableOpacity
                style={[styles.avatarBox, { backgroundColor: colors.surfaceContainerHigh, borderColor: colors.primary }]}
                onPress={() => setShowImagePicker(true)}
              >
                {avatar ? (
                  <Image source={{ uri: avatar }} style={styles.avatarImg} />
                ) : (
                  <Text style={{ fontSize: 32 }}>👤</Text>
                )}
                <View style={[styles.cameraBadge, { backgroundColor: colors.primary }]}>
                  <Camera size={12} color={colors.onPrimary} />
                </View>
              </TouchableOpacity>
              <Text style={{ fontSize: 11, color: colors.primary, marginTop: 6, fontWeight: '700' }}>
                Tap to Change Profile Picture
              </Text>
            </View>

            <Input label="Display / Legal Name" value={name} onChangeText={setName} />
            <Input label="Contact Hotline / Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
            <Input label="Email Address" value={user?.email || ''} editable={false} />

            <Button title="Save Profile Changes" variant="primary" onPress={handleSave} style={{ marginTop: 16 }} />
          </ScrollView>

          <ImagePickerModal
            visible={showImagePicker}
            onClose={() => setShowImagePicker(false)}
            onSelectImage={(url) => setAvatar(url)}
            title="Upload Profile Picture"
          />
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  container: { maxHeight: '85%', borderTopLeftRadius: 24, borderTopRightRadius: 24, borderWidth: 1, padding: 20, paddingBottom: 32 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 18, fontWeight: '800', flex: 1, flexShrink: 1, paddingRight: 8 },
  avatarBox: { width: 72, height: 72, borderRadius: 36, borderWidth: 2, justifyContent: 'center', alignItems: 'center', position: 'relative', overflow: 'hidden' },
  avatarImg: { width: '100%', height: '100%' },
  cameraBadge: { position: 'absolute', bottom: 0, right: 0, width: 22, height: 22, borderRadius: 11, justifyContent: 'center', alignItems: 'center' },
});
