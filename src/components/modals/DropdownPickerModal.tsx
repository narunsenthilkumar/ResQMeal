import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, ScrollView } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { Check, X } from 'lucide-react-native';

export interface DropdownOption {
  id: string;
  label: string;
  subtitle?: string;
  icon?: string;
}

interface DropdownPickerModalProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  options: DropdownOption[];
  selectedValue: string;
  onSelect: (option: DropdownOption) => void;
}

export const DropdownPickerModal: React.FC<DropdownPickerModalProps> = ({
  visible,
  onClose,
  title,
  options,
  selectedValue,
  onSelect,
}) => {
  const { colors } = useTheme();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <TouchableOpacity activeOpacity={1} style={styles.overlay} onPress={onClose}>
        <TouchableOpacity
          activeOpacity={1}
          style={[styles.container, { backgroundColor: colors.surfaceContainer, borderColor: colors.outlineVariant }]}
        >
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.onSurface }]}>{title}</Text>
            <TouchableOpacity onPress={onClose}>
              <X size={20} color={colors.onSurfaceVariant} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.scroll} contentContainerStyle={{ paddingVertical: 8 }}>
            {options.map((opt, idx) => {
              const isSelected = selectedValue === opt.id || selectedValue === opt.label;
              return (
                <TouchableOpacity
                  key={`${opt.id}-${idx}`}
                  style={[
                    styles.optionRow,
                    {
                      backgroundColor: isSelected ? colors.primaryContainer + '25' : colors.surfaceContainerLow,
                      borderColor: isSelected ? colors.primary : colors.outlineVariant,
                    },
                  ]}
                  onPress={() => {
                    onSelect(opt);
                    onClose();
                  }}
                >
                  {opt.icon ? <Text style={styles.icon}>{opt.icon}</Text> : null}
                  <View style={styles.textCol}>
                    <Text style={[styles.optionLabel, { color: isSelected ? colors.primary : colors.onSurface }]}>
                      {opt.label}
                    </Text>
                    {opt.subtitle ? (
                      <Text style={[styles.optionSub, { color: colors.onSurfaceVariant }]}>{opt.subtitle}</Text>
                    ) : null}
                  </View>
                  {isSelected ? <Check size={18} color={colors.primary} /> : null}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  container: { maxHeight: '70%', borderTopLeftRadius: 24, borderTopRightRadius: 24, borderWidth: 1, padding: 20, paddingBottom: 32 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  title: { fontSize: 18, fontWeight: '800' },
  scroll: { maxHeight: 340 },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    marginVertical: 4,
  },
  icon: { fontSize: 20, marginRight: 10 },
  textCol: { flex: 1 },
  optionLabel: { fontSize: 14, fontWeight: '700' },
  optionSub: { fontSize: 11, marginTop: 2 },
});
