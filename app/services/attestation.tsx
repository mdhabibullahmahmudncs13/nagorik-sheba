import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import * as DocumentPicker from 'expo-document-picker';
import { useAuth } from '../../contexts/AuthContext';
import { createApplication } from '../../lib/database';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { Card } from '../../components/Card';
import { FileUploader } from '../../components/FileUploader';
import { ScreenContainer } from '../../components/ScreenContainer';
import { Colors, withOpacity } from '../../constants/colors';
import { FontSize, FontWeight } from '../../constants/typography';
import { Spacing } from '../../constants/spacing';

const DOCUMENT_TYPES = [
  'Educational Certificate',
  'Birth Certificate',
  'Marriage Certificate',
  'Death Certificate',
  'Land Document',
  'Other',
];

export default function AttestationScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [selectedDocType, setSelectedDocType] = useState('Educational Certificate');
  const [purpose, setPurpose] = useState('');
  const [dateNeeded, setDateNeeded] = useState('');
  const [selectedFile, setSelectedFile] = useState<DocumentPicker.DocumentPickerAsset | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const handleFileSelect = (file: DocumentPicker.DocumentPickerAsset) => {
    setSelectedFile(file);
    // Simulate upload progress
    setUploadProgress(0);
    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 10;
      });
    }, 100);
  };

  const validateForm = () => {
    if (!selectedFile) {
      Alert.alert('Document Required', 'Please upload the document to be attested');
      return false;
    }

    if (!purpose.trim()) {
      Alert.alert('Purpose Required', 'Please enter the purpose of attestation');
      return false;
    }

    if (purpose.trim().length < 10) {
      Alert.alert('Invalid Purpose', 'Purpose must be at least 10 characters');
      return false;
    }

    if (!dateNeeded) {
      Alert.alert('Date Required', 'Please enter when you need the attested document');
      return false;
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!user) {
      Alert.alert('Error', 'You must be logged in to submit an application');
      return;
    }

    if (!validateForm()) {
      return;
    }

    try {
      setIsSubmitting(true);

      // In a real app, you would upload the file to storage first
      // and get the file ID. For now, we'll use the file name as a placeholder
      const applicationData = {
        document_type: selectedDocType,
        document_id: selectedFile!.name, // In real app, this would be storage ID
        purpose: purpose.trim(),
        date_needed: dateNeeded,
      };

      const application = await createApplication(
        'attestation',
        user.$id,
        user.name,
        applicationData
      );

      Alert.alert(
        'Success',
        `Your attestation request has been submitted successfully!\n\nApplication ID: ${application.$id}\n\nYou will be notified once the document is ready.`,
        [
          {
            text: 'OK',
            onPress: () => {
              setPurpose('');
              setDateNeeded('');
              setSelectedFile(null);
              setUploadProgress(0);
              router.back();
            },
          },
        ]
      );
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to submit attestation request');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ScreenContainer scrollable>
      <View style={styles.header}>
        <Text style={styles.title}>Document Attestation</Text>
        <Text style={styles.subtitle}>Get your documents officially attested</Text>
      </View>

      <Card elevated style={styles.card}>
        <Text style={styles.sectionTitle}>Applicant Information</Text>
        
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Name:</Text>
          <Text style={styles.infoValue}>{user?.name}</Text>
        </View>
        
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>NID:</Text>
          <Text style={styles.infoValue}>{user?.nid}</Text>
        </View>
        
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Phone:</Text>
          <Text style={styles.infoValue}>{user?.phone}</Text>
        </View>
      </Card>

      <Card elevated style={styles.card}>
        <Text style={styles.sectionTitle}>Document Type</Text>
        <View style={styles.typeContainer}>
          {DOCUMENT_TYPES.map((type) => (
            
<Button
              key={type}
              title={type}
              variant={selectedDocType === type ? 'primary' : 'outline'}
              size="small"
              onPress={() => setSelectedDocType(type)}
              style={styles.typeButton}
            />
          ))}
        </View>
      </Card>

      <Card elevated style={styles.card}>
        <FileUploader
          label="Upload Document *"
          onFileSelect={handleFileSelect}
          acceptedTypes={['application/pdf', 'image/*']}
          maxSizeInMB={10}
        />
        
        {uploadProgress > 0 && uploadProgress < 100 && (
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${uploadProgress}%` }]} />
            </View>
            <Text style={styles.progressText}>{uploadProgress}%</Text>
          </View>
        )}

        {uploadProgress === 100 && (
          <View style={styles.successContainer}>
            <Text style={styles.successText}>✓ Document uploaded successfully</Text>
          </View>
        )}
      </Card>

      <Card elevated style={styles.card}>
        <Text style={styles.sectionTitle}>Attestation Details</Text>
        
        <Input
          label="Purpose of Attestation *"
          value={purpose}
          onChangeText={setPurpose}
          placeholder="e.g., For higher education abroad, job application, etc."
          multiline
        />

        <Input
          label="Date Needed *"
          value={dateNeeded}
          onChangeText={setDateNeeded}
          placeholder="e.g., Within 7 days, By 15th January, etc."
        />
      </Card>

      <Card elevated style={styles.infoCard}>
        <Text style={styles.infoCardTitle}>📋 Important Information</Text>
        <Text style={styles.infoCardText}>
          • Processing time: 3-5 working days{'\n'}
          • Attestation fee: 500 BDT (payable upon collection){'\n'}
          • Original document must be presented during collection{'\n'}
          • Valid ID proof required for collection
        </Text>
      </Card>

      
<Button
        title="Submit Request"
        onPress={handleSubmit}
        loading={isSubmitting}
        disabled={isSubmitting}
        style={styles.submitButton}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    marginBottom: Spacing.lg,
  },
  title: {
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.bold,
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
  },
  card: {
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: Spacing.sm,
  },
  infoLabel: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.textSecondary,
    width: 80,
  },
  infoValue: {
    flex: 1,
    fontSize: FontSize.md,
    color: Colors.text,
  },
  typeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  typeButton: {
    marginBottom: Spacing.sm,
  },
  progressContainer: {
    marginTop: Spacing.md,
  },
  progressBar: {
    height: 8,
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: Spacing.xs,
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.primary,
  },
  progressText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  successContainer: {
    marginTop: Spacing.md,
    padding: Spacing.sm,
    backgroundColor: withOpacity(Colors.success, 0.06),
    borderRadius: 8,
  },
  successText: {
    fontSize: FontSize.sm,
    color: Colors.success,
    fontWeight: FontWeight.medium,
  },
  infoCard: {
    backgroundColor: withOpacity(Colors.info, 0.06),
    borderLeftWidth: 4,
    borderLeftColor: Colors.info,
  },
  infoCardTitle: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    color: Colors.info,
    marginBottom: Spacing.sm,
  },
  infoCardText: {
    fontSize: FontSize.sm,
    color: Colors.text,
    lineHeight: 20,
  },
  submitButton: {
    marginTop: Spacing.md,
    marginBottom: Spacing.xl,
  },
});
