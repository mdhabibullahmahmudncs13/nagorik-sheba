import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Modal,
  Alert,
  TextInput,
  Switch,
} from 'react-native';
import {
  getAllowancesByCategory,
  createAllowance,
  updateAllowance,
  deleteAllowance,
} from '../../lib/database';
import { Allowance, AllowanceCategory } from '../../lib/types';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { Card } from '../../components/Card';
import { Badge } from '../../components/Badge';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { useProtectedRoute } from '../../hooks/useProtectedRoute';
import { Colors } from '../../constants/colors';
import { FontSize, FontWeight } from '../../constants/typography';
import { Spacing } from '../../constants/spacing';

const CATEGORIES: { label: string; value: AllowanceCategory }[] = [
  { label: 'Old Age', value: 'old_age_allowance' },
  { label: "Widow's", value: 'widows_allowance' },
  { label: 'Poverty', value: 'poverty_allowance' },
  { label: 'Education', value: 'education_assistance' },
];

interface FormState {
  beneficiary_name: string;
  nid: string;
  amount: string;
  items: string;
  start_date: string;
  active: boolean;
}

const EMPTY_FORM: FormState = {
  beneficiary_name: '',
  nid: '',
  amount: '',
  items: '',
  start_date: new Date().toISOString().split('T')[0],
  active: true,
};

export default function AllowanceManagerScreen() {
  useProtectedRoute('admin');

  const [activeCategory, setActiveCategory] = useState<AllowanceCategory>('old_age_allowance');
  const [allowances, setAllowances] = useState<Allowance[]>([]);
  const [filtered, setFiltered] = useState<Allowance[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState<Allowance | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);

  const fetchAllowances = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await getAllowancesByCategory(activeCategory);
      setAllowances(data);
      setFiltered(data);
      setSearchQuery('');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to load allowances');
    } finally {
      setIsLoading(false);
    }
  }, [activeCategory]);

  useEffect(() => {
    fetchAllowances();
  }, [fetchAllowances]);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (!query.trim()) {
      setFiltered(allowances);
    } else {
      const q = query.toLowerCase();
      setFiltered(
        allowances.filter(
          (a) =>
            a.beneficiary_name.toLowerCase().includes(q) ||
            a.nid.includes(q)
        )
      );
    }
  };

  const openCreate = () => {
    setEditingItem(null);
    setForm(EMPTY_FORM);
    setModalVisible(true);
  };

  const openEdit = (item: Allowance) => {
    setEditingItem(item);
    setForm({
      beneficiary_name: item.beneficiary_name,
      nid: item.nid,
      amount: item.amount?.toString() ?? '',
      items: item.items ?? '',
      start_date: item.start_date,
      active: item.status === 'Active',
    });
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!form.beneficiary_name.trim()) {
      Alert.alert('Required', 'Please enter beneficiary name');
      return;
    }
    if (!form.nid.trim()) {
      Alert.alert('Required', 'Please enter NID');
      return;
    }

    try {
      setIsSubmitting(true);
      const payload = {
        category: activeCategory,
        beneficiary_name: form.beneficiary_name.trim(),
        nid: form.nid.trim(),
        amount: form.amount ? parseFloat(form.amount) : undefined,
        items: form.items.trim() || undefined,
        start_date: form.start_date,
        status: form.active ? ('Active' as const) : ('Inactive' as const),
      };

      if (editingItem) {
        await updateAllowance(editingItem.$id, payload);
        Alert.alert('Success', 'Beneficiary updated');
      } else {
        await createAllowance(payload);
        Alert.alert('Success', 'Beneficiary added');
      }

      setModalVisible(false);
      fetchAllowances();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to save');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = (item: Allowance) => {
    Alert.alert(
      'Delete Beneficiary',
      `Remove ${item.beneficiary_name} from the list?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteAllowance(item.$id);
              fetchAllowances();
            } catch (error: any) {
              Alert.alert('Error', error.message || 'Failed to delete');
            }
          },
        },
      ]
    );
  };

  const renderItem = ({ item }: { item: Allowance }) => (
    <Card elevated style={styles.itemCard}>
      <View style={styles.itemHeader}>
        <Text style={styles.itemName}>{item.beneficiary_name}</Text>
        <Badge
          label={item.status}
          variant={item.status === 'Active' ? 'success' : 'warning'}
          size="small"
        />
      </View>
      <Text style={styles.itemNid}>NID: {item.nid}</Text>
      {item.amount !== undefined && (
        <Text style={styles.itemDetail}>Amount: ৳{item.amount}</Text>
      )}
      {item.items && (
        <Text style={styles.itemDetail}>Items: {item.items}</Text>
      )}
      <Text style={styles.itemDate}>Since: {item.start_date}</Text>
      <View style={styles.itemActions}>
        <Button
          title="Edit"
          variant="outline"
          size="small"
          onPress={() => openEdit(item)}
          style={styles.actionBtn}
        />
        <Button
          title="Delete"
          variant="ghost"
          size="small"
          onPress={() => handleDelete(item)}
          style={styles.actionBtn}
        />
      </View>
    </Card>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Allowance Manager</Text>
        <Button title="+ Add" variant="secondary" size="small" onPress={openCreate} />
      </View>

      {/* Category tabs */}
      <View style={styles.tabRow}>
        {CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat.value}
            style={[styles.tab, activeCategory === cat.value && styles.tabActive]}
            onPress={() => setActiveCategory(cat.value)}
          >
            <Text style={[styles.tabText, activeCategory === cat.value && styles.tabTextActive]}>
              {cat.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search by name or NID..."
          value={searchQuery}
          onChangeText={handleSearch}
          placeholderTextColor={Colors.textSecondary}
        />
      </View>

      {/* List */}
      {isLoading ? (
        <LoadingSpinner message="Loading beneficiaries..." />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.$id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>
                {searchQuery ? 'No results found' : 'No beneficiaries in this category'}
              </Text>
            </View>
          }
        />
      )}

      {/* Create / Edit Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {editingItem ? 'Edit Beneficiary' : 'Add Beneficiary'}
            </Text>

            <Input
              label="Beneficiary Name *"
              value={form.beneficiary_name}
              onChangeText={(v) => setForm((f) => ({ ...f, beneficiary_name: v }))}
              placeholder="Full name"
            />
            <Input
              label="NID *"
              value={form.nid}
              onChangeText={(v) => setForm((f) => ({ ...f, nid: v }))}
              placeholder="National ID number"
              keyboardType="numeric"
            />
            <Input
              label="Amount (৳)"
              value={form.amount}
              onChangeText={(v) => setForm((f) => ({ ...f, amount: v }))}
              placeholder="Monthly amount"
              keyboardType="numeric"
            />
            <Input
              label="Items"
              value={form.items}
              onChangeText={(v) => setForm((f) => ({ ...f, items: v }))}
              placeholder="e.g. Rice 10kg, Oil 2L"
            />
            <Input
              label="Start Date"
              value={form.start_date}
              onChangeText={(v) => setForm((f) => ({ ...f, start_date: v }))}
              placeholder="YYYY-MM-DD"
            />

            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Active</Text>
              <Switch
                value={form.active}
                onValueChange={(v) => setForm((f) => ({ ...f, active: v }))}
                trackColor={{ true: Colors.primary }}
              />
            </View>

            <View style={styles.modalActions}>
              <Button
                title="Save"
                variant="primary"
                onPress={handleSave}
                loading={isSubmitting}
                disabled={isSubmitting}
                style={styles.actionBtn}
              />
              <Button
                title="Cancel"
                variant="outline"
                onPress={() => setModalVisible(false)}
                style={styles.actionBtn}
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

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
  tabRow: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  tab: {
    flex: 1,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: { borderBottomColor: Colors.primary },
  tabText: { fontSize: FontSize.sm, color: Colors.textSecondary, fontWeight: FontWeight.medium },
  tabTextActive: { color: Colors.primary, fontWeight: FontWeight.bold },
  searchContainer: {
    padding: Spacing.md,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  searchInput: {
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: 8,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    fontSize: FontSize.md,
    color: Colors.text,
  },
  listContent: { padding: Spacing.md },
  itemCard: { marginBottom: Spacing.md },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  itemName: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.text, flex: 1 },
  itemNid: { fontSize: FontSize.sm, color: Colors.textSecondary, marginBottom: Spacing.xs },
  itemDetail: { fontSize: FontSize.md, color: Colors.text, marginBottom: Spacing.xs },
  itemDate: { fontSize: FontSize.sm, color: Colors.textSecondary, marginBottom: Spacing.md },
  itemActions: { flexDirection: 'row', gap: Spacing.sm },
  actionBtn: { flex: 1 },
  emptyContainer: { alignItems: 'center', paddingVertical: Spacing.xxl },
  emptyText: { fontSize: FontSize.md, color: Colors.textSecondary },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: Spacing.lg,
    width: '90%',
    maxHeight: '90%',
  },
  modalTitle: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    color: Colors.text,
    marginBottom: Spacing.lg,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: Spacing.md,
  },
  switchLabel: { fontSize: FontSize.md, fontWeight: FontWeight.semibold, color: Colors.text },
  modalActions: { flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.lg },
});
