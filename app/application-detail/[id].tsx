import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { databases, DATABASE_ID, APPLICATIONS_COLLECTION_ID } from '../../lib/appwrite';
import { Application } from '../../lib/types';
import { Card } from '../../components/Card';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { ErrorMessage } from '../../components/ErrorMessage';
import { Colors, withOpacity } from '../../constants/colors';
import { FontSize, FontWeight } from '../../constants/typography';
import { Spacing } from '../../constants/spacing';

export default function ApplicationDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [application, setApplication] = useState<Application | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) fetchApplication();
  }, [id]);

  const fetchApplication = async () => {
    try {
      setError(null);
      const doc = await databases.getDocument(DATABASE_ID, APPLICATIONS_COLLECTION_ID, id);
      setApplication({
        ...doc,
        data: typeof doc.data === 'string' ? JSON.parse(doc.data) : doc.data,
      } as unknown as Application);
    } catch (err: any) {
      setError(err.message || 'Failed to load application');
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'Pending': return 'warning';
      case 'Approved': return 'success';
      case 'Rejected': return 'error';
      case 'Ready_to_Collect': return 'info';
      default: return 'info';
    }
  };

  const formatFieldName = (key: string) =>
    key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

  if (isLoading) return <LoadingSpinner message="Loading application..." />;
  if (error || !application) return <ErrorMessage message={error || 'Application not found'} onRetry={fetchApplication} />;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Status Header */}
      <Card elevated style={styles.statusCard}>
        <View style={styles.statusRow}>
          <Badge label={application.status} variant={getStatusVariant(application.status)} />
          <Text style={styles.appId}>#{application.$id.slice(-8).toUpperCase()}</Text>
        </View>
        <Text style={styles.appType}>
          {application.type.replace(/_/g, ' ').toUpperCase()}
        </Text>
        <Text style={styles.submittedDate}>
          Submitted: {formatDate(application.submission_date)}
        </Text>
      </Card>

      {/* Applicant Info */}
      <Card elevated style={styles.card}>
        <Text style={styles.sectionTitle}>Applicant Information</Text>
        <DetailRow label="Name" value={application.applicant_name} />
        <DetailRow label="Applicant ID" value={application.applicant_id} />
      </Card>

      {/* Application Data */}
      {application.data && Object.keys(application.data).length > 0 && (
        <Card elevated style={styles.card}>
          <Text style={styles.sectionTitle}>Application Details</Text>
          {Object.entries(application.data).map(([key, value]) => {
            if (!value || (Array.isArray(value) && value.length === 0)) return null;
            const displayValue = Array.isArray(value) ? value.join(', ') : String(value);
            return <DetailRow key={key} label={formatFieldName(key)} value={displayValue} />;
          })}
        </Card>
      )}

      {/* Admin Response */}
      {(application.admin_comment || application.processed_date) && (
        <Card elevated style={{ ...styles.card, ...styles.adminCard }}>
          <Text style={styles.sectionTitle}>Admin Response</Text>
          {application.processed_date && (
            <DetailRow label="Processed" value={formatDate(application.processed_date)} />
          )}
          {application.admin_comment && (
            <View style={styles.commentBox}>
              <Text style={styles.commentLabel}>Comment:</Text>
              <Text style={styles.commentText}>{application.admin_comment}</Text>
            </View>
          )}
        </Card>
      )}

      <Button
        title="Go Back"
        variant="outline"
        onPress={() => router.back()}
        style={styles.backButton}
      />
    </ScrollView>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={rowStyles.row}>
      <Text style={rowStyles.label}>{label}:</Text>
      <Text style={rowStyles.value}>{value}</Text>
    </View>
  );
}

const rowStyles = StyleSheet.create({
  row: { flexDirection: 'row', marginBottom: Spacing.sm },
  label: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold, color: Colors.textSecondary, width: 120 },
  value: { flex: 1, fontSize: FontSize.sm, color: Colors.text },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.md },
  statusCard: { marginBottom: Spacing.md },
  statusRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm },
  appId: { fontSize: FontSize.sm, color: Colors.textSecondary, fontFamily: 'monospace' },
  appType: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.text, marginBottom: Spacing.xs },
  submittedDate: { fontSize: FontSize.sm, color: Colors.textSecondary },
  card: { marginBottom: Spacing.md },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.text, marginBottom: Spacing.md },
  adminCard: { backgroundColor: withOpacity(Colors.info, 0.03), borderLeftWidth: 4, borderLeftColor: Colors.info },
  commentBox: { marginTop: Spacing.sm, padding: Spacing.md, backgroundColor: Colors.backgroundSecondary, borderRadius: 8 },
  commentLabel: { fontSize: FontSize.sm, fontWeight: FontWeight.bold, color: Colors.textSecondary, marginBottom: Spacing.xs },
  commentText: { fontSize: FontSize.md, color: Colors.text, lineHeight: 20 },
  backButton: { marginTop: Spacing.md, marginBottom: Spacing.xl },
});
