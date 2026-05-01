import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Modal, Alert } from 'react-native';
import { getApplicationsByStatus, updateApplicationStatus } from '../../lib/database';
import { Application, ApplicationStatus } from '../../lib/types';
import { useAuth } from '../../contexts/AuthContext';
import { Card } from '../../components/Card';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { ScreenContainer } from '../../components/ScreenContainer';
import { useProtectedRoute } from '../../hooks/useProtectedRoute';
import { Colors } from '../../constants/colors';
import { FontSize, FontWeight } from '../../constants/typography';
import { Spacing } from '../../constants/spacing';

export default function ApplicationQueueScreen() {
  useProtectedRoute('admin');
  const { user } = useAuth();
  
  const [applications, setApplications] = useState<Application[]>([]);
  const [filteredApplications, setFilteredApplications] = useState<Application[]>([]);
  const [selectedStatus, setSelectedStatus] = useState<ApplicationStatus>('Pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [adminComment, setAdminComment] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    fetchApplications();
  }, [selectedStatus]);

  useEffect(() => {
    filterApplications();
  }, [applications, searchQuery]);

  const fetchApplications = async () => {
    try {
      setIsLoading(true);
      const apps = await getApplicationsByStatus(selectedStatus);
      setApplications(apps);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to load applications');
    } finally {
      setIsLoading(false);
    }
  };

  const filterApplications = () => {
    if (!searchQuery.trim()) {
      setFilteredApplications(applications);
      return;
    }

    const filtered = applications.filter(
      (app) =>
        app.applicant_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        app.$id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        app.type.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredApplications(filtered);
  };

  const handleApplicationPress = (app: Application) => {
    setSelectedApp(app);
    setAdminComment('');
    setModalVisible(true);
  };

  const handleUpdateStatus = async (newStatus: ApplicationStatus) => {
    if (!selectedApp || !user) return;

    try {
      setIsProcessing(true);
      await updateApplicationStatus(
        selectedApp.$id,
        newStatus,
        user.$id,
        adminComment.trim()
      );

      Alert.alert('Success', `Application ${newStatus.toLowerCase()} successfully`);
      setModalVisible(false);
      fetchApplications();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to update application');
    } finally {
      setIsProcessing(false);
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

  const getStatusVariant = (status: ApplicationStatus) => {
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

  const renderApplicationItem = ({ item }: { item: Application }) => (
    <TouchableOpacity onPress={() => handleApplicationPress(item)}>
      <Card elevated style={styles.appCard}>
        <View style={styles.appHeader}>
          <Badge label={item.status} variant={getStatusVariant(item.status)} size="small" />
          <Text style={styles.appDate}>{formatDate(item.submission_date)}</Text>
        </View>
        <Text style={styles.appType}>{item.type.replace(/_/g, ' ').toUpperCase()}</Text>
        <Text style={styles.appApplicant}>Applicant: {item.applicant_name}</Text>
        <Text style={styles.appId}>ID: {item.$id}</Text>
      </Card>
    </TouchableOpacity>
  );

  if (isLoading) {
    return <LoadingSpinner message="Loading applications..." />;
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Application Queue</Text>
      </View>

      <View style={styles.filterContainer}>
        <View style={styles.statusTabs}>
          {(['Pending', 'Approved', 'Rejected'] as ApplicationStatus[]).map((status) => (
            <TouchableOpacity
              key={status}
              style={[
                styles.statusTab,
                selectedStatus === status && styles.statusTabActive,
              ]}
              onPress={() => setSelectedStatus(status)}
            >
              <Text
                style={[
                  styles.statusTabText,
                  selectedStatus === status && styles.statusTabTextActive,
                ]}
              >
                {status}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.searchContainer}>
          <Input
            label="Search"
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search by name or ID..."
          />
        </View>
      </View>

      <FlatList
        data={filteredApplications}
        renderItem={renderApplicationItem}
        keyExtractor={(item) => item.$id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No applications found</Text>
          </View>
        }
      />

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Application Details</Text>

            {selectedApp && (
              <View style={styles.modalBody}>
                <Text style={styles.detailLabel}>Type:</Text>
                <Text style={styles.detailValue}>
                  {selectedApp.type.replace(/_/g, ' ').toUpperCase()}
                </Text>

                <Text style={styles.detailLabel}>Applicant:</Text>
                <Text style={styles.detailValue}>{selectedApp.applicant_name}</Text>

                <Text style={styles.detailLabel}>Submission Date:</Text>
                <Text style={styles.detailValue}>
                  {formatDate(selectedApp.submission_date)}
                </Text>

                <Text style={styles.detailLabel}>Status:</Text>
                <Badge
                  label={selectedApp.status}
                  variant={getStatusVariant(selectedApp.status)}
                  size="small"
                />

                <Input
                  label="Admin Comment"
                  value={adminComment}
                  onChangeText={setAdminComment}
                  placeholder="Add a comment (optional)"
                  multiline
                  style={styles.commentInput}
                />

                <View style={styles.modalActions}>
                  <Button
                    title="Approve"
                    variant="primary"
                    onPress={() => handleUpdateStatus('Approved')}
                    loading={isProcessing}
                    disabled={isProcessing}
                    style={styles.actionButton}
                  />
                  <Button
                    title="Reject"
                    variant="outline"
                    onPress={() => handleUpdateStatus('Rejected')}
                    loading={isProcessing}
                    disabled={isProcessing}
                    style={styles.actionButton}
                  />
                </View>

                <Button
                  title="Close"
                  variant="ghost"
                  onPress={() => setModalVisible(false)}
                />
              </View>
            )}
          </View>
        </View>
      </Modal>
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
  filterContainer: {
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  statusTabs: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
  },
  statusTab: {
    flex: 1,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  statusTabActive: {
    borderBottomColor: Colors.primary,
  },
  statusTabText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontWeight: FontWeight.medium,
  },
  statusTabTextActive: {
    color: Colors.primary,
    fontWeight: FontWeight.bold,
  },
  searchContainer: {
    padding: Spacing.md,
  },
  listContent: {
    padding: Spacing.md,
  },
  appCard: {
    marginBottom: Spacing.md,
  },
  appHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  appDate: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  appType: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    color: Colors.primary,
    marginBottom: Spacing.xs,
  },
  appApplicant: {
    fontSize: FontSize.md,
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  appId: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: Spacing.lg,
    width: '90%',
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    color: Colors.text,
    marginBottom: Spacing.lg,
  },
  modalBody: {
    marginBottom: Spacing.md,
  },
  detailLabel: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    color: Colors.textSecondary,
    marginTop: Spacing.md,
    marginBottom: Spacing.xs,
  },
  detailValue: {
    fontSize: FontSize.md,
    color: Colors.text,
  },
  commentInput: {
    marginTop: Spacing.md,
  },
  modalActions: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginTop: Spacing.lg,
    marginBottom: Spacing.md,
  },
  actionButton: {
    flex: 1,
  },
});
