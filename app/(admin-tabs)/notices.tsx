import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Modal,
  Alert,
  Switch,
} from 'react-native';
import {
  getPublishedNotices,
  createNotice,
  updateNotice,
  deleteNotice,
} from '../../lib/database';
import { Notice, NoticeCategory } from '../../lib/types';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { Card } from '../../components/Card';
import { Badge } from '../../components/Badge';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { useProtectedRoute } from '../../hooks/useProtectedRoute';
import { Colors } from '../../constants/colors';
import { FontSize, FontWeight } from '../../constants/typography';
import { Spacing } from '../../constants/spacing';

const CATEGORIES: NoticeCategory[] = ['General', 'Urgent', 'Government', 'Event'];

export default function NoticeManagerScreen() {
  useProtectedRoute('admin');
  const { user } = useAuth();

  const [notices, setNotices] = useState<Notice[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingNotice, setEditingNotice] = useState<Notice | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form state
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [category, setCategory] = useState<NoticeCategory>('General');
  const [published, setPublished] = useState(false);

  useEffect(() => {
    fetchNotices();
  }, []);

  const fetchNotices = async () => {
    try {
      setIsLoading(true);
      // Fetch all notices including unpublished for admin
      const data = await getPublishedNotices(undefined, 100);
      setNotices(data);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to load notices');
    } finally {
      setIsLoading(false);
    }
  };

  const openCreateModal = () => {
    setEditingNotice(null);
    setTitle('');
    setBody('');
    setCategory('General');
    setPublished(false);
    setModalVisible(true);
  };

  const openEditModal = (notice: Notice) => {
    setEditingNotice(notice);
    setTitle(notice.title);
    setBody(notice.body);
    setCategory(notice.category);
    setPublished(notice.published);
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!user) return;

    if (!title.trim()) {
      Alert.alert('Required', 'Please enter a title');
      return;
    }
    if (!body.trim() || body.trim().length < 10) {
      Alert.alert('Required', 'Please enter notice body (at least 10 characters)');
      return;
    }

    try {
      setIsSubmitting(true);

      if (editingNotice) {
        await updateNotice(editingNotice.$id, { title: title.trim(), body: body.trim(), category, published });
        Alert.alert('Success', 'Notice updated successfully');
      } else {
        await createNotice(title.trim(), body.trim(), category, user.$id, user.name, published);
        Alert.alert('Success', 'Notice created successfully');
      }

      setModalVisible(false);
      fetchNotices();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to save notice');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = (notice: Notice) => {
    Alert.alert(
      'Delete Notice',
      `Are you sure you want to delete "${notice.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteNotice(notice.$id);
              fetchNotices();
            } catch (error: any) {
              Alert.alert('Error', error.message || 'Failed to delete notice');
            }
          },
        },
      ]
    );
  };

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

  if (isLoading) return <LoadingSpinner message="Loading notices..." />;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Notice Manager</Text>
        <Button title="+ Create" variant="secondary" size="small" onPress={openCreateModal} />
      </View>

      <FlatList
        data={notices}
        keyExtractor={(item) => item.$id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <Card elevated style={styles.noticeCard}>
            <View style={styles.noticeHeader}>
              <Badge label={item.category} variant="info" size="small" />
              <Badge
                label={item.published ? 'Published' : 'Draft'}
                variant={item.published ? 'success' : 'warning'}
                size="small"
              />
            </View>
            <Text style={styles.noticeTitle}>{item.title}</Text>
            <Text style={styles.noticeBody} numberOfLines={2}>{item.body}</Text>
            <Text style={styles.noticeDate}>{formatDate(item.created_date)}</Text>
            <View style={styles.actions}>
              <Button title="Edit" variant="outline" size="small" onPress={() => openEditModal(item)} style={styles.actionBtn} />
              <Button title="Delete" variant="ghost" size="small" onPress={() => handleDelete(item)} style={styles.actionBtn} />
            </View>
          </Card>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No notices yet. Create one!</Text>
          </View>
        }
      />

      <Modal visible={modalVisible} animationType="slide" transparent onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{editingNotice ? 'Edit Notice' : 'Create Notice'}</Text>

            <Input label="Title *" value={title} onChangeText={setTitle} placeholder="Notice title" />
            <Input label="Body *" value={body} onChangeText={setBody} placeholder="Notice content..." multiline />

            <Text style={styles.fieldLabel}>Category</Text>
            <View style={styles.categoryRow}>
              {CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[styles.catChip, category === cat && styles.catChipActive]}
                  onPress={() => setCategory(cat)}
                >
                  <Text style={[styles.catChipText, category === cat && styles.catChipTextActive]}>{cat}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.publishRow}>
              <Text style={styles.fieldLabel}>Published</Text>
              <Switch
                value={published}
                onValueChange={setPublished}
                trackColor={{ true: Colors.primary }}
              />
            </View>

            <View style={styles.modalActions}>
              <Button title="Save" variant="primary" onPress={handleSave} loading={isSubmitting} disabled={isSubmitting} style={styles.actionBtn} />
              <Button title="Cancel" variant="outline" onPress={() => setModalVisible(false)} style={styles.actionBtn} />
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
  listContent: { padding: Spacing.md },
  noticeCard: { marginBottom: Spacing.md },
  noticeHeader: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.sm },
  noticeTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.text, marginBottom: Spacing.xs },
  noticeBody: { fontSize: FontSize.md, color: Colors.textSecondary, marginBottom: Spacing.xs },
  noticeDate: { fontSize: FontSize.sm, color: Colors.textSecondary, marginBottom: Spacing.md },
  actions: { flexDirection: 'row', gap: Spacing.sm },
  actionBtn: { flex: 1 },
  emptyContainer: { alignItems: 'center', paddingVertical: Spacing.xxl },
  emptyText: { fontSize: FontSize.md, color: Colors.textSecondary },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { backgroundColor: Colors.white, borderRadius: 12, padding: Spacing.lg, width: '90%', maxHeight: '85%' },
  modalTitle: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.text, marginBottom: Spacing.lg },
  fieldLabel: { fontSize: FontSize.md, fontWeight: FontWeight.semibold, color: Colors.text, marginBottom: Spacing.sm, marginTop: Spacing.md },
  categoryRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.md },
  catChip: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: 20, backgroundColor: Colors.backgroundSecondary },
  catChipActive: { backgroundColor: Colors.primary },
  catChipText: { fontSize: FontSize.sm, color: Colors.textSecondary },
  catChipTextActive: { color: Colors.white },
  publishRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: Spacing.md },
  modalActions: { flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.lg },
});
