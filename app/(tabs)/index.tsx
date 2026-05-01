import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { getLatestNotice } from '../../lib/database';
import { Notice, ServiceItem } from '../../lib/types';
import { Logo } from '../../components/Logo';
import { ServiceGrid } from '../../components/ServiceGrid';
import { Card } from '../../components/Card';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { ErrorMessage } from '../../components/ErrorMessage';
import { ScreenContainer } from '../../components/ScreenContainer';
import { Colors } from '../../constants/colors';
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
      <View style={styles.header}>
        <Logo size="medium" variant="full" />
      </View>

      <View style={styles.welcomeSection}>
        <Text style={styles.welcomeText}>Welcome, {user?.name || 'Citizen'}!</Text>
        <Text style={styles.dateText}>
          {new Date().toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
        </Text>
      </View>

      {latestNotice && (
        <Card elevated style={styles.noticeCard}>
          <View style={styles.noticeHeader}>
            <Text style={styles.noticeLabel}>📢 Latest Notice</Text>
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
  header: {
    alignItems: 'center',
    marginVertical: Spacing.lg,
  },
  welcomeSection: {
    marginBottom: Spacing.lg,
  },
  welcomeText: {
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.bold,
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  dateText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  noticeCard: {
    marginBottom: Spacing.lg,
    backgroundColor: Colors.primaryLight + '10',
  },
  noticeHeader: {
    marginBottom: Spacing.xs,
  },
  noticeLabel: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    color: Colors.primary,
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
