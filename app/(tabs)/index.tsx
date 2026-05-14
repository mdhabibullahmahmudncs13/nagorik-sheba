import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { useApp } from '../../contexts/AppContext';
import { getLatestNotice } from '../../lib/database';
import { Notice, ServiceItem } from '../../lib/types';
import { Logo } from '../../components/Logo';
import { ServiceGrid } from '../../components/ServiceGrid';
import { Card } from '../../components/Card';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { ErrorMessage } from '../../components/ErrorMessage';
import { ScreenContainer } from '../../components/ScreenContainer';
import { Colors, withOpacity } from '../../constants/colors';
import { FontSize, FontWeight } from '../../constants/typography';
import { Spacing } from '../../constants/spacing';

const SERVICES: ServiceItem[] = [
  { id: 'area-introduction', title: 'Area Introduction', icon: '🗺️', route: '/services/area-introduction' },
  { id: 'certificates', title: 'Certificates', icon: '📜', route: '/services/certificates' },
  { id: 'registration', title: 'Registration', icon: '📝', route: '/services/registration' },
  { id: 'attestation', title: 'Attestation', icon: '✅', route: '/services/attestation' },
  { id: 'allowances', title: 'Allowances', icon: '💰', route: '/services/allowances' },
  { id: 'heir-info', title: 'Heir Info', icon: '👨‍👩‍👧‍👦', route: '/services/heir-info' },
  { id: 'problem-report', title: 'Report Problem', icon: '⚠️', route: '/services/problem-report' },
  { id: 'healthcare', title: 'Healthcare', icon: '🏥', route: '/services/healthcare' },
  { id: 'legal-aid', title: 'Legal Aid', icon: '⚖️', route: '/services/legal-aid' },
  { id: 'notice-board', title: 'Notice Board', icon: '📢', route: '/services/notice-board' },
];

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { isOffline } = useApp();
  const [latestNotice, setLatestNotice] = useState<Notice | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = async () => {
    try {
      setError(null);
      const notice = await getLatestNotice();
      setLatestNotice(notice);
    } catch (err: any) {
      setError(err.message || 'Failed to load data');
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const handleServicePress = (serviceId: string) => {
    const service = SERVICES.find((s) => s.id === serviceId);
    if (service) {
      router.push(service.route as any);
    }
  };

  if (isLoading) {
    return <LoadingSpinner message="Loading..." />;
  }

  if (error && !latestNotice) {
    return <ErrorMessage message={error} onRetry={fetchData} />;
  }

  return (
    <ScreenContainer
      scrollable={true}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
      }
    >
      <View style={styles.heroCard}>
        <View style={styles.heroGlowOne} />
        <View style={styles.heroGlowTwo} />
        <View style={styles.heroTopRow}>
          <Logo size="medium" variant="full" />
          <View style={[styles.statusPill, isOffline ? styles.statusPillOffline : styles.statusPillOnline]}>
            <Text style={styles.statusPillText}>{isOffline ? 'Offline cached' : 'Live sync'}</Text>
          </View>
        </View>

        <Text style={styles.welcomeText}>Welcome, {user?.name || 'Citizen'}!</Text>
        <Text style={styles.heroSubtitle}>
          Manage services, track requests, and read official updates from one clean dashboard.
        </Text>

        <View style={styles.heroMetaRow}>
          <View style={styles.metaChip}>
            <Text style={styles.metaChipValue}>{SERVICES.length}</Text>
            <Text style={styles.metaChipLabel}>Services</Text>
          </View>
          <View style={styles.metaChip}>
            <Text style={styles.metaChipValue}>{latestNotice ? '1' : '0'}</Text>
            <Text style={styles.metaChipLabel}>Latest notice</Text>
          </View>
          <View style={styles.metaChip}>
            <Text style={styles.metaChipValue}>{isOffline ? 'Cached' : 'Online'}</Text>
            <Text style={styles.metaChipLabel}>Mode</Text>
          </View>
        </View>
      </View>

      {latestNotice && (
        <Card elevated style={styles.noticeCard}>
          <View style={styles.noticeHeader}>
            <Text style={styles.noticeLabel}>📢 Latest Notice</Text>
            <Text style={styles.noticeTag}>Updated</Text>
          </View>
          <Text style={styles.noticeTitle}>{latestNotice.title}</Text>
          <Text style={styles.noticeBody} numberOfLines={3}>
            {latestNotice.body}
          </Text>
        </Card>
      )}

      <View style={styles.servicesSection}>
        <Text style={styles.sectionTitle}>Services</Text>
        <ServiceGrid services={SERVICES} onServicePress={handleServicePress} />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    marginTop: Spacing.sm,
    marginBottom: Spacing.lg,
    borderRadius: 28,
    padding: Spacing.lg,
    overflow: 'hidden',
    backgroundColor: Colors.primary,
  },
  heroGlowOne: {
    position: 'absolute',
    top: -20,
    right: -30,
    width: 120,
    height: 120,
    borderRadius: 9999,
    backgroundColor: Colors.white + '14',
  },
  heroGlowTwo: {
    position: 'absolute',
    bottom: -35,
    left: -20,
    width: 140,
    height: 140,
    borderRadius: 9999,
    backgroundColor: Colors.white + '10',
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.lg,
  },
  statusPill: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: 999,
  },
  statusPillOnline: {
    backgroundColor: Colors.white + '18',
  },
  statusPillOffline: {
    backgroundColor: Colors.warning + '22',
  },
  statusPillText: {
    color: Colors.white,
    fontSize: 11,
    fontWeight: FontWeight.bold,
    letterSpacing: 0.4,
  },
  welcomeText: {
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.bold,
    color: Colors.white,
    lineHeight: 31,
  },
  heroSubtitle: {
    fontSize: FontSize.md,
    lineHeight: 22,
    color: Colors.white + 'E6',
    marginTop: Spacing.xs,
  },
  heroMetaRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.lg,
  },
  metaChip: {
    flex: 1,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.sm,
    borderRadius: 18,
    backgroundColor: Colors.white + '12',
  },
  metaChipValue: {
    color: Colors.white,
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    marginBottom: 2,
  },
  metaChipLabel: {
    color: Colors.white + 'D9',
    fontSize: 11,
    fontWeight: FontWeight.medium,
  },
  noticeCard: {
    marginBottom: Spacing.lg,
    backgroundColor: withOpacity(Colors.primaryLight, 0.09),
  },
  noticeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  noticeLabel: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    color: Colors.primary,
  },
  noticeTag: {
    fontSize: 11,
    fontWeight: FontWeight.bold,
    color: Colors.primary,
    backgroundColor: withOpacity(Colors.primary, 0.08),
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: 999,
  },
  noticeTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  noticeBody: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  servicesSection: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    color: Colors.text,
    marginBottom: Spacing.md,
  },
});
