import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { getDashboardStats, getUserApplications } from '../../lib/database';
import { Application } from '../../lib/types';
import { StatCard } from '../../components/StatCard';
import { Card } from '../../components/Card';
import { Badge } from '../../components/Badge';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { ErrorMessage } from '../../components/ErrorMessage';
import { useProtectedRoute } from '../../hooks/useProtectedRoute';
import { Colors, withOpacity } from '../../constants/colors';
import { FontSize, FontWeight } from '../../constants/typography';
import { Spacing } from '../../constants/spacing';

interface DashboardStats {
  todayApplications: number;
  pendingApprovals: number;
  activeNotices: number;
  registeredUsers: number;
}

export default function AdminDashboardScreen() {
  useProtectedRoute('admin');
  
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentApplications, setRecentApplications] = useState<Application[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchDashboardData();
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(() => {
      fetchDashboardData(true);
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const fetchDashboardData = async (silent = false) => {
    try {
      if (!silent) {
        setError(null);
      }
      
      const dashboardStats = await getDashboardStats();
      setStats(dashboardStats);

      // Fetch recent applications (last 10)
      // In a real app, you'd have a function to get all recent applications
      // For now, we'll use a placeholder
      setRecentApplications([]);
    } catch (err: any) {
      if (!silent) {
        setError(err.message || 'Failed to load dashboard data');
      }
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchDashboardData();
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'Pending':
        return 'warning';
      case 'Approved':
        return 'success';
      case 'Rejected':
        return 'error';
      default:
        return 'info';
    }
  };

  if (isLoading) {
    return <LoadingSpinner message="Loading dashboard..." />;
  }

  if (error && !stats) {
    return <ErrorMessage message={error} onRetry={() => fetchDashboardData()} />;
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
      }
    >
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Admin Dashboard</Text>
        <Text style={styles.headerSubtitle}>
          Last updated: {new Date().toLocaleTimeString()}
        </Text>
      </View>

      <View style={styles.statsGrid}>
        <View style={styles.statRow}>
          <View style={styles.statItem}>
            <StatCard
              title="Today's Applications"
              value={stats?.todayApplications || 0}
              icon="📝"
              color={Colors.primary}
            />
          </View>
          <View style={styles.statItem}>
            <StatCard
              title="Pending Approvals"
              value={stats?.pendingApprovals || 0}
              icon="⏳"
              color={Colors.warning}
            />
          </View>
        </View>
        <View style={styles.statRow}>
          <View style={styles.statItem}>
            <StatCard
              title="Active Notices"
              value={stats?.activeNotices || 0}
              icon="📢"
              color={Colors.info}
            />
          </View>
          <View style={styles.statItem}>
            <StatCard
              title="Registered Users"
              value={stats?.registeredUsers || 0}
              icon="👥"
              color={Colors.success}
            />
          </View>
        </View>
      </View>

      <View style={styles.quickActions}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionGrid}>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: withOpacity(Colors.primary, 0.06) }]}
            onPress={() => router.push('/(admin-tabs)/notices' as any)}
          >
            <Text style={styles.actionIcon}>📢</Text>
            <Text style={styles.actionText}>Create Notice</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: withOpacity(Colors.warning, 0.06) }]}
            onPress={() => router.push('/(admin-tabs)/applications' as any)}
          >
            <Text style={styles.actionIcon}>📋</Text>
            <Text style={styles.actionText}>Application Queue</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: withOpacity(Colors.info, 0.06) }]}
            onPress={() => router.push('/(admin-tabs)/users' as any)}
          >
            <Text style={styles.actionIcon}>👥</Text>
            <Text style={styles.actionText}>Manage Users</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: withOpacity(Colors.success, 0.06) }]}
            onPress={() => router.push('/(admin-tabs)/notices' as any)}
          >
            <Text style={styles.actionIcon}>📝</Text>
            <Text style={styles.actionText}>Manage Notices</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.recentActivity}>
        <Text style={styles.sectionTitle}>Recent Activity</Text>
        {recentApplications.length === 0 ? (
          <Card elevated>
            <Text style={styles.emptyText}>No recent activity</Text>
          </Card>
        ) : (
          recentApplications.map((app) => (
            <Card key={app.$id} elevated style={styles.activityCard}>
              <View style={styles.activityHeader}>
                <Text style={styles.activityTitle}>{app.type.replace('_', ' ')}</Text>
                <Badge
                  label={app.status}
                  variant={getStatusVariant(app.status)}
                  size="small"
                />
              </View>
              <Text style={styles.activityApplicant}>
                Applicant: {app.applicant_name}
              </Text>
              <Text style={styles.activityDate}>
                {formatDate(app.submission_date)}
              </Text>
            </Card>
          ))
        )}
      </View>

      <View style={styles.systemInfo}>
        <Card elevated style={styles.infoCard}>
          <Text style={styles.infoTitle}>ℹ️ System Information</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Server Status:</Text>
            <Text style={[styles.infoValue, { color: Colors.success }]}>
              ● Online
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Database:</Text>
            <Text style={[styles.infoValue, { color: Colors.success }]}>
              ● Connected
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Last Backup:</Text>
            <Text style={styles.infoValue}>
              {new Date().toLocaleDateString()}
            </Text>
          </View>
        </Card>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    backgroundColor: Colors.primary,
    padding: Spacing.lg,
  },
  headerTitle: {
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.bold,
    color: Colors.white,
    marginBottom: Spacing.xs,
  },
  headerSubtitle: {
    fontSize: FontSize.sm,
    color: withOpacity(Colors.white, 0.8),
  },
  statsGrid: {
    padding: Spacing.md,
  },
  statRow: {
    flexDirection: 'row',
    marginBottom: Spacing.md,
    gap: Spacing.md,
  },
  statItem: {
    flex: 1,
  },
  quickActions: {
    padding: Spacing.md,
  },
  sectionTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  actionButton: {
    width: '47%',
    padding: Spacing.md,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionIcon: {
    fontSize: 32,
    marginBottom: Spacing.sm,
  },
  actionText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
    color: Colors.text,
    textAlign: 'center',
  },
  recentActivity: {
    padding: Spacing.md,
  },
  activityCard: {
    marginBottom: Spacing.sm,
  },
  activityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  activityTitle: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    color: Colors.text,
    textTransform: 'capitalize',
  },
  activityApplicant: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  activityDate: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
  },
  emptyText: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    textAlign: 'center',
    padding: Spacing.lg,
  },
  systemInfo: {
    padding: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  infoCard: {
    backgroundColor: Colors.backgroundSecondary,
  },
  infoTitle: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  infoLabel: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  infoValue: {
    fontSize: FontSize.sm,
    color: Colors.text,
    fontWeight: FontWeight.medium,
  },
});
