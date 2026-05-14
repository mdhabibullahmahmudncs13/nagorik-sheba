import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Modal,
  Alert,
} from 'react-native';
import { useAuth } from '../../contexts/AuthContext';
import {
  getAllowancesByCategory,
  searchAllowances,
  createApplication,
} from '../../lib/database';
import { Allowance, AllowanceCategory } from '../../lib/types';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { Card } from '../../components/Card';
import { Badge } from '../../components/Badge';
import { FileUploader } from '../../components/FileUploader';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { Colors, withOpacity } from '../../constants/colors';
import { FontSize, FontWeight } from '../../constants/typography';
import { Spacing } from '../../constants/spacing';
import * as DocumentPicker from 'expo-document-picker';

const CATEGORIES: { label: string; value: AllowanceCategory }[] = [
  { label: 'Old Age Allowance', value: 'old_age_allowance' },
  { label: 'Widows Allowance', value: 'widows_allowance' },
  { label: 'Poverty Allowance', value: 'poverty_allowance' },
  { label: 'Education Assistance', value: 'education_assistance' },
];

export default function AllowancesScreen() {
  const { user } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState<AllowanceCategory>('old_age_allowance');
  const [beneficiaries, setBeneficiaries] = useState<Allowance[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Application form state
  const [applicationCategory, setApplicationCategory] = useState<AllowanceCategory>('old_age_allowance');
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [selectedFile, setSelectedFile] = useState<DocumentPicker.DocumentPickerAsset | null>(null);

  useEffect(() => {
    fetchBeneficiaries();
  }, [selectedCategory]);

  const fetchBeneficiaries = async () => {
    try {
      setIsLoading(true);
      const data = await getAllowancesByCategory(selectedCategory, 'Active');
      setBeneficiaries(data);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to load beneficiaries');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      fetchBeneficiaries();
      return;
    }

    try {
      setIsLoading(true);
      const results = await searchAllowances(searchQuery);
      const filtered = results.filter((item) => item.category === selectedCategory);
      setBeneficiaries(filtered);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to search');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileSelect = (file: DocumentPicker.DocumentPickerAsset) => {
    setSelectedFile(file);
  };

  const handleApply = async () => {
    if (!user) {
      Alert.alert('Error', 'You must be logged in to apply');
      return;
    }

    if (!additionalInfo.trim() || additionalInfo.trim().length < 20) {
      Alert.alert('Required', 'Please provide additional information (at least 20 characters)');
      return;
    }

    if (!selectedFile) {
      Alert.alert('Required', 'Please upload eligibility proof documents');
      return;
    }

    try {
      setIsSubmitting(true);

      const applicationData = {
        allowance_category: applicationCategory,
        eligibility_proof: selectedFile.name,
        supporting_documents: [selectedFile.name],
      };

      await createApplication(
        applicationCategory,
        user.$id,
        user.name,
        applicationData
      );

      Alert.alert(
        'Success',
        'Your allowance application has been submitted successfully!',
        [
          {
            text: 'OK',
            onPress: () => {
              setModalVisible(false);
              setAdditionalInfo('');
              setSelectedFile(null);
            },
          },
        ]
      );
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to submit application');
    } finally {
      setIsSubmitting(false);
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

  const renderBeneficiaryItem = ({ item }: { item: Allowance }) => (
    <Card elevated style={styles.beneficiaryCard}>
      <View style={styles.beneficiaryHeader}>
        <Text style={styles.beneficiaryName}>{item.beneficiary_name}</Text>
        <Badge
          label={item.status}
          variant={item.status === 'Active' ? 'success' : 'error'}
          size="small"
        />
      </View>
      <Text style={styles.beneficiaryNid}>NID: {item.nid}</Text>
      {item.amount && (
        <Text style={styles.beneficiaryAmount}>Amount: {item.amount} BDT/month</Text>
      )}
      {item.items && (
        <Text style={styles.beneficiaryItems}>Items: {item.items}</Text>
      )}
      <Text style={styles.beneficiaryDate}>Since: {formatDate(item.start_date)}</Text>
    </Card>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Allowances & Benefits</Text>
        <Text style={styles.headerSubtitle}>View beneficiaries and apply</Text>
      </View>

      <View style={styles.categoryContainer}>
        {CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat.value}
            style={[
              styles.categoryChip,
              selectedCategory === cat.value && styles.categoryChipActive,
            ]}
            onPress={() => setSelectedCategory(cat.value)}
          >
            <Text
              style={[
                styles.categoryChipText,
                selectedCategory === cat.value && styles.categoryChipTextActive,
              ]}
            >
              {cat.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.searchContainer}>
        <Input
          label="Search"
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search by name or NID..."
          style={styles.searchInput}
        />
        
<Button
          title="Search"
          variant="primary"
          size="small"
          onPress={handleSearch}
          style={styles.searchButton}
        />
      </View>

      <View style={styles.applyContainer}>
        
<Button
          title="Apply for Allowance"
          variant="primary"
          onPress={() => setModalVisible(true)}
        />
      </View>

      {isLoading ? (
        <LoadingSpinner message="Loading beneficiaries..." />
      ) : (
        <FlatList
          data={beneficiaries}
          renderItem={renderBeneficiaryItem}
          keyExtractor={(item) => item.$id}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No beneficiaries found</Text>
            </View>
          }
        />
      )}

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Apply for Allowance</Text>

            <View style={styles.modalBody}>
              <Text style={styles.sectionTitle}>Select Category</Text>
              <View style={styles.categoryModalContainer}>
                {CATEGORIES.map((cat) => (
                  <TouchableOpacity
                    key={cat.value}
                    style={[
                      styles.categoryModalChip,
                      applicationCategory === cat.value && styles.categoryModalChipActive,
                    ]}
                    onPress={() => setApplicationCategory(cat.value)}
                  >
                    <Text
                      style={[
                        styles.categoryModalChipText,
                        applicationCategory === cat.value && styles.categoryModalChipTextActive,
                      ]}
                    >
                      {cat.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.sectionTitle}>Additional Information *</Text>
              <Input
                label="Additional Information"
                value={additionalInfo}
                onChangeText={setAdditionalInfo}
                placeholder="Explain why you need this allowance..."
                multiline
              />

              <FileUploader
                label="Eligibility Proof Documents *"
                onFileSelect={handleFileSelect}
                acceptedTypes={['application/pdf', 'image/*']}
                maxSizeInMB={10}
              />

              <View style={styles.modalActions}>
                
<Button
                  title="Submit"
                  variant="primary"
                  onPress={handleApply}
                  loading={isSubmitting}
                  disabled={isSubmitting}
                  style={styles.actionButton}
                />
                
<Button
                  title="Cancel"
                  variant="outline"
                  onPress={() => setModalVisible(false)}
                  style={styles.actionButton}
                />
              </View>
            </View>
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
    marginBottom: Spacing.xs,
  },
  headerSubtitle: {
    fontSize: FontSize.md,
    color: withOpacity(Colors.white, 0.8),
  },
  categoryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: Spacing.md,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    gap: Spacing.sm,
  },
  categoryChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: 20,
    backgroundColor: Colors.backgroundSecondary,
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
  searchContainer: {
    flexDirection: 'row',
    padding: Spacing.md,
    backgroundColor: Colors.white,
    gap: Spacing.sm,
  },
  searchInput: {
    flex: 1,
  },
  searchButton: {
    minWidth: 80,
  },
  applyContainer: {
    padding: Spacing.md,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  listContent: {
    padding: Spacing.md,
  },
  beneficiaryCard: {
    marginBottom: Spacing.md,
  },
  beneficiaryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  beneficiaryName: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.text,
  },
  beneficiaryNid: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  beneficiaryAmount: {
    fontSize: FontSize.md,
    color: Colors.success,
    fontWeight: FontWeight.semibold,
    marginBottom: Spacing.xs,
  },
  beneficiaryItems: {
    fontSize: FontSize.md,
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  beneficiaryDate: {
    fontSize: FontSize.sm,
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
  sectionTitle: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    color: Colors.text,
    marginTop: Spacing.md,
    marginBottom: Spacing.sm,
  },
  categoryModalContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  categoryModalChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: 20,
    backgroundColor: Colors.backgroundSecondary,
  },
  categoryModalChipActive: {
    backgroundColor: Colors.primary,
  },
  categoryModalChipText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontWeight: FontWeight.medium,
  },
  categoryModalChipTextActive: {
    color: Colors.white,
  },
  modalActions: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginTop: Spacing.lg,
  },
  actionButton: {
    flex: 1,
  },
});
