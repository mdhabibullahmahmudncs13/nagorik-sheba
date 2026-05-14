import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { getUserApplications } from '../../lib/database';
import { Application, ApplicationStatus } from '../../lib/types';
import { ApplicationCard } from '../../components/ApplicationCard';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { ErrorMessage } from '../../components/ErrorMessage';
import { ScreenContainer } from '../../components/ScreenContainer';
import { Colors } from '../../constants/colors';
import { FontSize, FontWeight } from '../../constants/typography';
import { Spacing } from '../../constants/spacing';

type FilterTab = 'All' | ApplicationStatus;

export default function ApplicationsScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [applications, setApplications] = useState<Application[]>([]);
  const [filteredApplications, setFilteredApplications] = useState<Application[]>([]);
  const [selectedTab, setSelectedTab] = useState<FilterTab>('All');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const handleApplicationPress = useCallback((applicationId: string) => {
    router.push(`/application-detail/${applicationId}` as any);
  }, [router]);
  const renderApplicationItem = useCallback(({ item }: { item: Application }) => (
    <ApplicationCard
      application={item}
      onPress={() => handleApplicationPress(item.$id)}
    />
  ), [handleApplicationPress]);

  const tabs: FilterTab[] = ['All', 'Pending', 'Approved', 'Rejected', 'Ready_to_Collect'];

  const fetchApplications = async () => {
    if (!user) return;

    try {
      setError(null);
      const apps = await getUserApplications(user.$id);
      setApplications(apps);
      filterApplications(apps, selectedTab);
    } catch (err: any) {
      setError(err.message || 'Failed to load applications');
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  const filterApplications = (apps: Application[], tab: FilterTab) => {
    if (tab === 'All') {
      setFilteredApplications(apps);
    } else {
      setFilteredApplications(apps.filter((app) => app.status === tab));
    }
  };

  useEffect(() => {
    fetchApplications();
  }, [user]);

  useEffect(() => {
    filterApplications(applications, selectedTab);
  }, [selectedTab]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchApplications();
  };

  const handleTabPress = (tab: FilterTab) => {
    setSelectedTab(tab);
  };

  if (isLoading) {
    return <LoadingSpinner message="Loading applications..." />;
  }

  if (error) {
    return <ErrorMessage message={error} onRetry={fetchApplications} />;
  }

  return (
    <ScreenContainer scrollable={false} padding={false}>
      <View style={styles.header}>
        <Text style={styles.title}>My Applications</Text>
      </View>

      <View style={styles.tabsContainer}>
        <FlatList
          horizontal
          data={tabs}
          keyExtractor={(item) => item}
          showsHorizontalScrollIndicator={false}
          renderItem={({ item }) => (
            <View
              style={[
                styles.tab,
                selectedTab === item && styles.activeTab,
              ]}
              onTouchEnd={() => handleTabPress(item)}
            >
              <Text
                style={[
                  styles.tabText,
                  selectedTab === item && styles.activeTabText,
                ]}
              >
                {item.replace('_', ' ')}
              </Text>
            </View>
          )}
        />
      </View>

      <FlatList
        data={filteredApplications}
        keyExtractor={(item) => item.$id}
        contentContainerStyle={styles.listContent}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={5}
        removeClippedSubviews={true}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        renderItem={renderApplicationItem}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No applications found</Text>
          </View>
        }
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    padding: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  title: {
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.bold,
    color: Colors.text,
  },
  tabsContainer: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    paddingHorizontal: Spacing.md,
  },
  tab: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    marginRight: Spacing.sm,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: Colors.primary,
  },
  tabText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontWeight: FontWeight.medium,
  },
  activeTabText: {
    color: Colors.primary,
    fontWeight: FontWeight.bold,
  },
  listContent: {
    padding: Spacing.md,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: Spacing.xxl,
  },
  emptyText: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
  },
});
