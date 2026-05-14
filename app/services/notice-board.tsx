import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Linking,
} from 'react-native';
import { getPublishedNotices } from '../../lib/database';
import { Notice, NoticeCategory } from '../../lib/types';
import { Card } from '../../components/Card';
import { Badge } from '../../components/Badge';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { ErrorMessage } from '../../components/ErrorMessage';
import { Colors, withOpacity } from '../../constants/colors';
import { FontSize, FontWeight } from '../../constants/typography';
import { Spacing } from '../../constants/spacing';

const CATEGORIES: { label: string; value: NoticeCategory | 'All' }[] = [
  { label: 'All', value: 'All' },
  { label: 'General', value: 'General' },
  { label: 'Urgent', value: 'Urgent' },
  { label: 'Government', value: 'Government' },
  { label: 'Event', value: 'Event' },
];

const OFFICE_CONTACTS = [
  { label: 'Main Office', value: '01700-000000', icon: '📞' },
  { label: 'Secretary', value: '01700-000001', icon: '📞' },
  { label: 'Email', value: 'office@unionparishad.gov.bd', icon: '📧' },
];

export default function NoticeBoardScreen() {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [filteredNotices, setFilteredNotices] = useState<Notice[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<NoticeCategory | 'All'>('All');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchNotices();
  }, []);

  useEffect(() => {
    if (selectedCategory === 'All') {
      setFilteredNotices(notices);
    } else {
      setFilteredNotices(notices.filter((n) => n.category === selectedCategory));
    }
  }, [selectedCategory, notices]);

  const fetchNotices = async () => {
    try {
      setError(null);
      const data = await getPublishedNotices();
      setNotices(data);
      setFilteredNotices(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load notices');
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchNotices();
  };

  const handleContact = (value: string, icon: string) => {
    if (icon === '📧') {
      Linking.openURL(`mailto:${value}`);
    } else {
      Linking.openURL(`tel:${value}`);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getCategoryVariant = (category: NoticeCategory): 'info' | 'warning' | 'success' | 'error' => {
    switch (category) {
      case 'Urgent': return 'error';
      case 'Government': return 'info';
      case 'Event': return 'success';
      default: return 'info';
    }
  };

  if (isLoading) return <LoadingSpinner message="Loading notices..." />;
  if (error && notices.length === 0) return <ErrorMessage message={error} onRetry={fetchNotices} />;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Notice Board</Text>
        <Text style={styles.headerSubtitle}>Official announcements & updates</Text>
      </View>

      <View style={styles.categoryRow}>
        {CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat.value}
            style={[styles.chip, selectedCategory === cat.value && styles.chipActive]}
            onPress={() => setSelectedCategory(cat.value)}
          >
            <Text style={[styles.chipText, selectedCategory === cat.value && styles.chipTextActive]}>
              {cat.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filteredNotices}
        keyExtractor={(item) => item.$id}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
        ListHeaderComponent={
          <Card elevated style={styles.officeCard}>
            <Text style={styles.officeTitle}>🏛️ Office Contact Information</Text>
            <Text style={styles.officeHours}>Office Hours: Sun–Thu, 9:00 AM – 5:00 PM</Text>
            <Text style={styles.officeAddress}>📍 Union Parishad Office, Upazila, District</Text>
            <View style={styles.contactList}>
              {OFFICE_CONTACTS.map((contact) => (
                <TouchableOpacity
                  key={contact.label}
                  style={styles.contactRow}
                  onPress={() => handleContact(contact.value, contact.icon)}
                >
                  <Text style={styles.contactIcon}>{contact.icon}</Text>
                  <View>
                    <Text style={styles.contactLabel}>{contact.label}</Text>
                    <Text style={styles.contactValue}>{contact.value}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </Card>
        }
        renderItem={({ item }) => (
          <Card elevated style={styles.noticeCard}>
            <View style={styles.noticeHeader}>
              <Badge label={item.category} variant={getCategoryVariant(item.category)} size="small" />
              <Text style={styles.dateText}>{formatDate(item.created_date)}</Text>
            </View>
            <Text style={styles.noticeTitle}>{item.title}</Text>
            <Text style={styles.noticeBody} numberOfLines={4}>{item.body}</Text>
            <Text style={styles.authorText}>— {item.author_name}</Text>
          </Card>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No notices available</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { padding: Spacing.lg, backgroundColor: Colors.primary },
  headerTitle: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: Colors.white, marginBottom: Spacing.xs },
  headerSubtitle: { fontSize: FontSize.md, color: withOpacity(Colors.white, 0.8) },
  categoryRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    gap: Spacing.sm,
  },
  chip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: 20,
    backgroundColor: Colors.backgroundSecondary,
  },
  chipActive: { backgroundColor: Colors.primary },
  chipText: { fontSize: FontSize.sm, color: Colors.textSecondary, fontWeight: FontWeight.medium },
  chipTextActive: { color: Colors.white },
  listContent: { padding: Spacing.md },
  officeCard: { marginBottom: Spacing.lg, backgroundColor: withOpacity(Colors.primary, 0.03) },
  officeTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.primary, marginBottom: Spacing.sm },
  officeHours: { fontSize: FontSize.sm, color: Colors.textSecondary, marginBottom: Spacing.xs },
  officeAddress: { fontSize: FontSize.sm, color: Colors.textSecondary, marginBottom: Spacing.md },
  contactList: { gap: Spacing.sm },
  contactRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  contactIcon: { fontSize: 20 },
  contactLabel: { fontSize: FontSize.sm, color: Colors.textSecondary },
  contactValue: { fontSize: FontSize.md, color: Colors.primary, fontWeight: FontWeight.semibold },
  noticeCard: { marginBottom: Spacing.md },
  noticeHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm },
  dateText: { fontSize: FontSize.sm, color: Colors.textSecondary },
  noticeTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.text, marginBottom: Spacing.sm },
  noticeBody: { fontSize: FontSize.md, color: Colors.textSecondary, lineHeight: 20, marginBottom: Spacing.sm },
  authorText: { fontSize: FontSize.sm, color: Colors.textSecondary, fontStyle: 'italic' },
  emptyContainer: { alignItems: 'center', paddingVertical: Spacing.xxl },
  emptyText: { fontSize: FontSize.md, color: Colors.textSecondary },
});
