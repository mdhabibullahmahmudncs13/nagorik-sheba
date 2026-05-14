import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Modal,
  Alert,
} from 'react-native';
import { databases, DATABASE_ID, USERS_COLLECTION_ID, Query } from '../../lib/appwrite';
import { User } from '../../lib/types';
import { Input } from '../../components/Input';
import { Card } from '../../components/Card';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { useProtectedRoute } from '../../hooks/useProtectedRoute';
import { Colors, withOpacity } from '../../constants/colors';
import { FontSize, FontWeight } from '../../constants/typography';
import { Spacing } from '../../constants/spacing';

export default function UserManagerScreen() {
  useProtectedRoute('admin');

  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredUsers(users);
      return;
    }
    const q = searchQuery.toLowerCase();
    setFilteredUsers(
      users.filter(
        (u) =>
          u.name.toLowerCase().includes(q) ||
          u.nid.includes(q) ||
          u.phone.includes(q)
      )
    );
  }, [searchQuery, users]);

  const fetchUsers = async () => {
    try {
      setIsLoading(true);
      const response = await databases.listDocuments(DATABASE_ID, USERS_COLLECTION_ID, [
        Query.orderDesc('$createdAt'),
        Query.limit(100),
      ]);
      setUsers(response.documents as unknown as User[]);
      setFilteredUsers(response.documents as unknown as User[]);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to load users');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRoleChange = async (userId: string, newRole: 'citizen' | 'admin') => {
    try {
      await databases.updateDocument(DATABASE_ID, USERS_COLLECTION_ID, userId, { role: newRole });
      Alert.alert('Success', `User role updated to ${newRole}`);
      setModalVisible(false);
      fetchUsers();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to update role');
    }
  };

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

  if (isLoading) return <LoadingSpinner message="Loading users..." />;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>User Manager</Text>
        <Text style={styles.headerCount}>{users.length} users</Text>
      </View>

      <View style={styles.searchContainer}>
        <Input
          label="Search"
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search by name, NID, or phone..."
        />
      </View>

      <FlatList
        data={filteredUsers}
        keyExtractor={(item) => item.$id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => { setSelectedUser(item); setModalVisible(true); }}>
            <Card elevated style={styles.userCard}>
              <View style={styles.userHeader}>
                <Text style={styles.userName}>{item.name}</Text>
                <Badge
                  label={item.role}
                  variant={item.role === 'admin' ? 'warning' : 'info'}
                  size="small"
                />
              </View>
              <Text style={styles.userPhone}>📞 {item.phone}</Text>
              <Text style={styles.userNid}>🪪 NID: {item.nid}</Text>
              <Text style={styles.userDate}>Registered: {formatDate(item.$createdAt)}</Text>
            </Card>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No users found</Text>
          </View>
        }
      />

      <Modal visible={modalVisible} animationType="slide" transparent onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {selectedUser && (
              <>
                <Text style={styles.modalTitle}>User Details</Text>

                <View style={styles.detailSection}>
                  <DetailRow label="Name" value={selectedUser.name} />
                  <DetailRow label="Phone" value={selectedUser.phone} />
                  <DetailRow label="NID" value={selectedUser.nid} />
                  <DetailRow label="Address" value={selectedUser.address} />
                  {selectedUser.email && <DetailRow label="Email" value={selectedUser.email} />}
                  <DetailRow label="Role" value={selectedUser.role} />
                  <DetailRow label="Registered" value={formatDate(selectedUser.$createdAt)} />
                </View>

                <Text style={styles.sectionTitle}>Change Role</Text>
                <View style={styles.roleActions}>
                  <Button
                    title="Set as Citizen"
                    variant={selectedUser.role === 'citizen' ? 'primary' : 'outline'}
                    size="small"
                    onPress={() => handleRoleChange(selectedUser.$id, 'citizen')}
                    style={styles.roleBtn}
                  />
                  <Button
                    title="Set as Admin"
                    variant={selectedUser.role === 'admin' ? 'primary' : 'outline'}
                    size="small"
                    onPress={() => handleRoleChange(selectedUser.$id, 'admin')}
                    style={styles.roleBtn}
                  />
                </View>

                <Button title="Close" variant="ghost" onPress={() => setModalVisible(false)} style={styles.closeBtn} />
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={detailStyles.row}>
      <Text style={detailStyles.label}>{label}:</Text>
      <Text style={detailStyles.value}>{value}</Text>
    </View>
  );
}

const detailStyles = StyleSheet.create({
  row: { flexDirection: 'row', marginBottom: Spacing.sm },
  label: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold, color: Colors.textSecondary, width: 90 },
  value: { flex: 1, fontSize: FontSize.sm, color: Colors.text },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.lg,
    backgroundColor: Colors.primary,
  },
  headerTitle: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: Colors.white },
  headerCount: { fontSize: FontSize.md, color: withOpacity(Colors.white, 0.8) },
  searchContainer: { padding: Spacing.md, backgroundColor: Colors.white, borderBottomWidth: 1, borderBottomColor: Colors.border },
  listContent: { padding: Spacing.md },
  userCard: { marginBottom: Spacing.md },
  userHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm },
  userName: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.text },
  userPhone: { fontSize: FontSize.sm, color: Colors.textSecondary, marginBottom: Spacing.xs },
  userNid: { fontSize: FontSize.sm, color: Colors.textSecondary, marginBottom: Spacing.xs },
  userDate: { fontSize: FontSize.xs, color: Colors.textSecondary },
  emptyContainer: { alignItems: 'center', paddingVertical: Spacing.xxl },
  emptyText: { fontSize: FontSize.md, color: Colors.textSecondary },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { backgroundColor: Colors.white, borderRadius: 12, padding: Spacing.lg, width: '90%' },
  modalTitle: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.text, marginBottom: Spacing.lg },
  detailSection: { marginBottom: Spacing.lg },
  sectionTitle: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: Colors.text, marginBottom: Spacing.md },
  roleActions: { flexDirection: 'row', gap: Spacing.md, marginBottom: Spacing.lg },
  roleBtn: { flex: 1 },
  closeBtn: { marginTop: Spacing.sm },
});
