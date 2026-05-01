import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../../contexts/AuthContext';
import { createApplication } from '../../lib/database';
import { applicationSchema } from '../../lib/validations';
import { ApplicationType } from '../../lib/types';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { Card } from '../../components/Card';
import { ScreenContainer } from '../../components/ScreenContainer';
import { Colors } from '../../constants/colors';
import { FontSize, FontWeight } from '../../constants/typography';
import { Spacing } from '../../constants/spacing';

const CERTIFICATE_TYPES: { label: string; value: ApplicationType }[] = [
  { label: 'Character Certificate', value: 'character_certificate' },
  { label: 'National Certificate', value: 'national_certificate' },
  { label: 'Income Certificate', value: 'income_certificate' },
  { label: 'Unmarried Certificate', value: 'unmarried_certificate' },
  { label: 'Family Certificate', value: 'family_certificate' },
];

export default function CertificatesScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [selectedType, setSelectedType] = useState<ApplicationType>('character_certificate');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(applicationSchema),
    defaultValues: {
      purpose: '',
      photoId: '',
    },
  });

  const handlePickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (!permissionResult.granted) {
      Alert.alert('Permission Required', 'Please allow access to your photo library');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [3, 4],
      quality: 0.8,
    });

    if (!result.canceled) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const onSubmit = async (data: any) => {
    if (!user) {
      Alert.alert('Error', 'You must be logged in to submit an application');
      return;
    }

    if (!photoUri) {
      Alert.alert('Photo Required', 'Please upload your photo');
      return;
    }

    try {
      setIsSubmitting(true);

      // In a real app, you would upload the photo to storage first
      // and get the file ID. For now, we'll use the URI as a placeholder
      const applicationData = {
        purpose: data.purpose,
        photo_id: photoUri,
      };

      const application = await createApplication(
        selectedType,
        user.$id,
        user.name,
        applicationData
      );

      Alert.alert(
        'Success',
        `Your application has been submitted successfully!\n\nApplication ID: ${application.$id}`,
        [
          {
            text: 'OK',
            onPress: () => {
              reset();
              setPhotoUri(null);
              router.back();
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

  return (
    <ScreenContainer scrollable>
      <View style={styles.header}>
        <Text style={styles.title}>Certificate Application</Text>
        <Text style={styles.subtitle}>Apply for various certificates</Text>
      </View>

      <Card elevated style={styles.card}>
        <Text style={styles.sectionTitle}>Select Certificate Type</Text>
        <View style={styles.typeContainer}>
          {CERTIFICATE_TYPES.map((type) => (
            
<Button
              key={type.value}
              title={type.label}
              variant={selectedType === type.value ? 'primary' : 'outline'}
              size="small"
              onPress={() => setSelectedType(type.value)}
              style={styles.typeButton}
            />
          ))}
        </View>
      </Card>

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
          <Text style={styles.infoLabel}>Address:</Text>
          <Text style={styles.infoValue}>{user?.address}</Text>
        </View>
      </Card>

      <Card elevated style={styles.card}>
        <Text style={styles.sectionTitle}>Application Details</Text>
        
        <Controller
          control={control}
          name="purpose"
          render={({ field: { onChange, value } }) => (
            <Input
              label="Purpose"
              value={value}
              onChangeText={onChange}
              placeholder="Enter the purpose of this certificate"
              multiline
              error={errors.purpose?.message}
            />
          )}
        />

        <View style={styles.photoSection}>
          <Text style={styles.photoLabel}>Applicant Photo *</Text>
          
<Button
            title={photoUri ? 'Change Photo' : 'Upload Photo'}
            variant="outline"
            onPress={handlePickImage}
          />
          {photoUri && (
            <Text style={styles.photoSuccess}>✓ Photo selected</Text>
          )}
        </View>
      </Card>

      
<Button
        title="Submit Application"
        onPress={handleSubmit(onSubmit)}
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
  typeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  typeButton: {
    marginBottom: Spacing.sm,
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
  photoSection: {
    marginTop: Spacing.md,
  },
  photoLabel: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  photoSuccess: {
    fontSize: FontSize.sm,
    color: Colors.success,
    marginTop: Spacing.sm,
  },
  submitButton: {
    marginTop: Spacing.md,
    marginBottom: Spacing.xl,
  },
});
