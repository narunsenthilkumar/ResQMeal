import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { useTheme } from '../../context/ThemeContext';
import { ConfirmDialogModal } from '../../components/modals/ConfirmDialogModal';
import { Trash2, ShieldAlert, CheckCircle, UserCheck } from 'lucide-react-native';

const MOCK_USERS = [
  { id: 'u1', name: 'Metro Fresh Market', role: 'Donor', status: 'Active', detail: 'Supermarket • 28 Donations' },
  { id: 'u2', name: 'Hope Shelter Express', role: 'NGO', status: 'Verified', detail: 'Tax ID: TX-9948102' },
  { id: 'u3', name: 'Alex Mercer', role: 'Volunteer', status: 'Active', detail: 'Motorcycle • 42 Deliveries' },
  { id: 'u4', name: 'Downtown Bakery', role: 'Donor', status: 'Pending Review', detail: 'FSSAI-88192' },
  { id: 'u5', name: 'City Relief Kitchen', role: 'NGO', status: 'Active', detail: 'Tax ID: TX-8819201' },
];

export const UserManagementScreen = ({ navigation }: any) => {
  const { colors } = useTheme();
  const [users, setUsers] = useState(MOCK_USERS);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const toggleStatus = (id: string) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, status: u.status === 'Active' || u.status === 'Verified' ? 'Suspended' : 'Active' } : u))
    );
  };

  const handleDeleteUser = () => {
    if (selectedUser) {
      setUsers((prev) => prev.filter((u) => u.id !== selectedUser.id));
    }
  };

  const filteredUsers = users.filter((u) => {
    if (search.trim()) {
      const q = search.toLowerCase();
      if (!u.name.toLowerCase().includes(q) && !u.detail.toLowerCase().includes(q)) {
        return false;
      }
    }
    if (roleFilter !== 'All' && u.role.toLowerCase() !== roleFilter.toLowerCase()) {
      return false;
    }
    return true;
  });

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Card variant="glass">
        <Badge label="ADMIN DIRECTORY" type="error" />
        <Text style={[styles.title, { color: colors.onSurface }]}>User Management</Text>
        <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>Audit user roles, statuses and access permissions</Text>
      </Card>

      <Input
        label=""
        placeholder="Search users by name, tax ID or role..."
        value={search}
        onChangeText={setSearch}
        containerStyle={{ marginTop: 8 }}
      />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginVertical: 8 }}>
        <View style={styles.chipRow}>
          {['All', 'Donor', 'NGO', 'Volunteer'].map((rf) => {
            const isSelected = roleFilter === rf;
            return (
              <TouchableOpacity
                key={rf}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: isSelected ? colors.primary : colors.surfaceContainerLow,
                    borderColor: isSelected ? colors.primary : colors.outlineVariant,
                  },
                ]}
                onPress={() => setRoleFilter(rf)}
              >
                <Text style={{ fontSize: 11, fontWeight: '700', color: isSelected ? colors.onPrimary : colors.onSurface }}>
                  {rf}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      {filteredUsers.map((u, index) => (
        <Card key={`${u.id}-${index}`} variant="container" style={{ marginTop: 8 }}>
          <View style={styles.rowBetween}>
            <Text style={[styles.userName, { color: colors.onSurface }]}>{u.name}</Text>
            <Badge
              label={u.status}
              type={u.status === 'Active' || u.status === 'Verified' ? 'success' : u.status === 'Suspended' ? 'error' : 'warning'}
            />
          </View>
          <Text style={[styles.userRole, { color: colors.onSurfaceVariant }]}>Role: {u.role} • {u.detail}</Text>

          <View style={styles.btnRow}>
            <Button
              title={u.status === 'Active' || u.status === 'Verified' ? 'Suspend User' : 'Reactivate'}
              variant={u.status === 'Active' || u.status === 'Verified' ? 'danger' : 'primary'}
              size="sm"
              onPress={() => toggleStatus(u.id)}
              style={{ flex: 1 }}
            />
            <Button
              title="Delete Account"
              variant="outline"
              size="sm"
              icon={<Trash2 size={12} color={colors.error} />}
              onPress={() => {
                setSelectedUser(u);
                setShowDeleteDialog(true);
              }}
              style={{ flex: 1 }}
            />
          </View>
        </Card>
      ))}

      <ConfirmDialogModal
        visible={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        onConfirm={handleDeleteUser}
        title={`Delete User ${selectedUser?.name}?`}
        message="Are you sure you want to permanently delete this user account from the system directory?"
        confirmText="Permanently Delete"
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingTop: 20 },
  title: { fontSize: 24, fontWeight: '800', marginTop: 4 },
  subtitle: { fontSize: 13, marginTop: 4 },
  chipRow: { flexDirection: 'row', gap: 6 },
  filterChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, borderWidth: 1 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  userName: { fontSize: 16, fontWeight: '700' },
  userRole: { fontSize: 12, marginTop: 2 },
  btnRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
});
