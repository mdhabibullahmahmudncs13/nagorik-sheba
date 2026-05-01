import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { getPublishedNotices } from '../../lib/database';
import { Notice, NoticeCategory } from '../../lib/types';
import { Card } from '../../components/Card';
import { Badge } from '../../components/Badge';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { ErrorMessage } from '../../components/ErrorMessage';
import { ScreenContainer } from '../../components/ScreenContainer';
import { Colors } from '../../constants/colors';
import { FontSize, FontWeight } from '../../constants/typography';
import { Spacing } from '../../constants/spacing';

const CATEGORIES: { label: string; value: NoticeCategory | 'All' }[] = [
  { label: 'All', value: 'All' },
  { label: 'General', value: 'General' },
  { label: 'Urgent', value: 'Urgent' },
  { label: 'Government', value: 'Government' },
  { label: 'Event', value: 'Event' },
];

export default function NoticesScreen() {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [filteredNotices, setFilteredNotices] = useState<Notice[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<NoticeCategory | 'All'>('All');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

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

  const handleRefresh = () => {
    setRefreshing(true);
    fetchNotices();
  };

  const handleCategoryPress = (category: NoticeCategory | 'All') => {
    setSelectedCategory(category);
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
      case 'Urgent':
        return 'error';
      case 'Government':
        return 'info';
      case 'Event':
        return 'success';
      default:
        return 'info';
    }
  };

  const renderNoticeItem = useCallback(({ item }: { item: Notice }) => (
    <Card elevated style={styles.noticeCard}>
      <View style={styles.noticeHeader}>
        <Badge
          label={item.category}
          variant={getCategoryVariant(item.category)}
          size="small"
        />
        <Text style={styles.dateText}>{formatDate(item.created_date)}</Text>
      </View>
      <Text style={styles.noticeTitle}>{item.title}</Text>
      <Text style={styles.noticeBody} numberOfLines={3}>
        {item.body}
      </Text>
      <Text style={styles.authorText}>By: {item.author_name}</Text>
    </Card>
  ), []);

  const renderCategoryChip = (category: { label: string; value: NoticeCategory | 'All' }) => (
    <TouchableOpacity
      key={category.value}
      style={[
        styles.categoryChip,
        selectedCategory === category.value && styles.categoryChipActive,
      ]}
      onPress={() => handleCategoryPress(category.value)}
    >
      <Text
        style={[
          styles.categoryChipText,
          selectedCategory === category.value && styles.categoryChipTextActive,
        ]}
      >
        {category.label}
      </Text>
    </TouchableOpacity>
  );

  if (isLoading) {
    return <LoadingSpinner message="Loading notices..." />;
  }

  if (error && notices.length === 0) {
    return <ErrorMessage message={error} onRetry={fetchNotices} />;
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Notices</Text>
      </View>

      <View style={styles.categoryContainer}>
        {CATEGORIES.map(renderCategoryChip)}
      </View>

      <FlatList
        data={filteredNotices}
        renderItem={renderNoticeItem}
        keyExtractor={(item) => item.$id}
        contentContainerStyle={styles.listContent}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={5}
        removeClippedSubviews={true}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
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
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    padding: Spacing.lg,
    backgroundColor: Colors.primary,
  },
  headerTitle: {
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.bold,
    color: Colors.white,
  },
  categoryContainer: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  categoryChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: 20,
    backgroundColor: Colors.backgroundSecondary,
    marginRight: Spacing.sm,
  },
  categoryChipActive: {
    backgroundColor: Colors.primary,
  },
  categoryChipText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontWeight: FontWeight.medium,
  },
  categoryChipTextActive: {
    color: Colors.white,
  },
  listContent: {
    padding: Spacing.md,
  },
  noticeCard: {
    marginBottom: Spacing.md,
  },
  noticeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  dateText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  noticeTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  noticeBody: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    lineHeight: 20,
    marginBottom: Spacing.sm,
  },
  authorText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontStyle: 'italic',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xxl,
  },
  emptyText: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
  },
});
