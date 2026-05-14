import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  FlatList,
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { useAuth } from '../../contexts/AuthContext';
import { createProblem, getUserProblems } from '../../lib/database';
import { problemReportSchema } from '../../lib/validations';
import { Problem, ProblemCategory } from '../../lib/types';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { Card } from '../../components/Card';
import { Badge } from '../../components/Badge';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { ScreenContainer } from '../../components/ScreenContainer';
import { Colors, withOpacity } from '../../constants/colors';
import { FontSize, FontWeight } from '../../constants/typography';
import { Spacing } from '../../constants/spacing';

const PROBLEM_CATEGORIES: { label: string; value: ProblemCategory }[] = [
  { label: 'Road Damage', value: 'road_damage' },
  { label: 'Water Supply', value: 'water_supply' },
  { label: 'Electricity', value: 'electricity' },
  { label: 'Sanitation', value: 'sanitation' },
  { label: 'Street Light', value: 'street_light' },
  { label: 'Garbage', value: 'garbage' },
  { label: 'Other', value: 'other' },
];

export default function ProblemReportScreen() {
  const { user } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState<ProblemCategory>('road_damage');
  const [photoUris, setPhotoUris] = useState<string[]>([]);
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [myReports, setMyReports] = useState<Problem[]>([]);
  const [isLoadingReports, setIsLoadingReports] = useState(true);
  const [activeTab, setActiveTab] = useState<'report' | 'my-reports'>('report');

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(problemReportSchema),
    defaultValues: {
      category: 'road_damage' as ProblemCategory,
      description: '',
      photos: [],
    },
  });

  useEffect(() => {
    requestLocationPermission();
    if (user) {
      fetchMyReports();
    }
  }, [user]);

  const requestLocationPermission = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status === 'granted') {
      const currentLocation = await Location.getCurrentPositionAsync({});
      setLocation({
        latitude: currentLocation.coords.latitude,
        longitude: currentLocation.coords.longitude,
      });
    }
  };

  const fetchMyReports = async () => {
    if (!user) return;
    
    try {
      const reports = await getUserProblems(user.$id);
      setMyReports(reports);
    } catch (error) {
      console.error('Failed to fetch reports:', error);
    } finally {
      setIsLoadingReports(false);
    }
  };

  const handlePickImage = async () => {
    if (photoUris.length >= 3) {
      Alert.alert('Limit Reached', 'You can upload maximum 3 photos');
      return;
    }

    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (!permissionResult.granted) {
      Alert.alert('Permission Required', 'Please allow access to your photo library');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: false,
      quality: 0.8,
    });

    if (!result.canceled) {
      setPhotoUris([...photoUris, result.assets[0].uri]);
    }
  };

  const handleRemovePhoto = (index: number) => {
    setPhotoUris(photoUris.filter((_, i) => i !== index));
  };

  const onSubmit = async (data: any) => {
    if (!user) {
      Alert.alert('Error', 'You must be logged in to report a problem');
      return;
    }

    if (!location) {
      Alert.alert('Location Required', 'Please enable location services');
      return;
    }

    try {
      setIsSubmitting(true);

      // In a real app, you would upload photos to storage first
      const problemData = {
        category: selectedCategory,
        description: data.description,
        location: {
          latitude: location.latitude,
          longitude: location.longitude,
        },
        photos: photoUris, // In real app, these would be storage IDs
        status: 'Reported' as const,
        priority: 'Medium' as const,
        reporter_id: user.$id,
        reporter_name: user.name,
        reported_date: new Date().toISOString(),
      };

      await createProblem(
        problemData.category,
        problemData.description,
        problemData.location,
        problemData.photos,
        problemData.reporter_id,
        problemData.reporter_name
      );

      Alert.alert(
        'Success',
        'Your problem report has been submitted successfully!',
        [
          {
            text: 'OK',
            onPress: () => {
              reset();
              setPhotoUris([]);
              setSelectedCategory('road_damage');
              fetchMyReports();
              setActiveTab('my-reports');
            },
          },
        ]
      );
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to submit report');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'Reported':
        return 'warning';
      case 'In_Progress':
        return 'info';
      case 'Resolved':
        return 'success';
      case 'Closed':
        return 'pending';
      default:
        return 'info';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'Urgent':
        return Colors.error;
      case 'High':
        return Colors.warning;
      case 'Medium':
        return Colors.info;
      case 'Low':
        return Colors.success;
      default:
        return Colors.textSecondary;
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

  const renderReportItem = ({ item }: { item: Problem }) => (
    <Card elevated style={styles.reportCard}>
      <View style={styles.reportHeader}>
        <Badge label={item.status} variant={getStatusVariant(item.status)} size="small" />
        <View style={[styles.priorityBadge, { backgroundColor: withOpacity(getPriorityColor(item.priority), 0.12) }]}> 
          <Text style={[styles.priorityText, { color: getPriorityColor(item.priority) }]}>
            {item.priority}
          </Text>
        </View>
      </View>
      <Text style={styles.reportCategory}>{item.category.replace('_', ' ').toUpperCase()}</Text>
      <Text style={styles.reportDescription} numberOfLines={3}>
        {item.description}
      </Text>
      <Text style={styles.reportDate}>Reported: {formatDate(item.reported_date)}</Text>
      {item.admin_notes && (
        <View style={styles.adminNotesContainer}>
          <Text style={styles.adminNotesLabel}>Admin Notes:</Text>
          <Text style={styles.adminNotes}>{item.admin_notes}</Text>
        </View>
      )}
    </Card>
  );

  const renderReportForm = () => (
    <ScrollView>
      <View style={styles.header}>
        <Text style={styles.title}>Report a Problem</Text>
        <Text style={styles.subtitle}>Help us improve our community</Text>
      </View>

      <Card elevated style={styles.card}>
        <Text style={styles.sectionTitle}>Problem Category</Text>
        <View style={styles.categoryContainer}>
          {PROBLEM_CATEGORIES.map((cat) => (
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
      </Card>

      <Card elevated style={styles.card}>
        <Text style={styles.sectionTitle}>Description</Text>
        <Controller
          control={control}
          name="description"
          render={({ field: { onChange, value } }) => (
            <Input
              label="Describe the problem"
              value={value}
              onChangeText={onChange}
              placeholder="Provide detailed information about the problem..."
              multiline
              error={errors.description?.message}
            />
          )}
        />
      </Card>

      <Card elevated style={styles.card}>
        <Text style={styles.sectionTitle}>Photos (Optional, max 3)</Text>
        <View style={styles.photoContainer}>
          {photoUris.map((uri, index) => (
            <View key={index} style={styles.photoItem}>
              <Text style={styles.photoText}>📷 Photo {index + 1}</Text>
              <TouchableOpacity onPress={() => handleRemovePhoto(index)}>
                <Text style={styles.removeText}>✕</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
        {photoUris.length < 3 && (
          
<Button
            title="Add Photo"
            variant="outline"
            onPress={handlePickImage}
          />
        )}
      </Card>

      <Card elevated style={styles.card}>
        <Text style={styles.sectionTitle}>Location</Text>
        <Text style={styles.locationText}>
          {location
            ? `📍 ${location.latitude.toFixed(6)}, ${location.longitude.toFixed(6)}`
            : '📍 Getting location...'}
        </Text>
      </Card>

      
<Button
        title="Submit Report"
        onPress={handleSubmit(onSubmit)}
        loading={isSubmitting}
        disabled={isSubmitting || !location}
        style={styles.submitButton}
      />
    </ScrollView>
  );

  const renderMyReports = () => {
    if (isLoadingReports) {
      return <LoadingSpinner message="Loading your reports..." />;
    }

    return (
      <FlatList
        data={myReports}
        renderItem={renderReportItem}
        keyExtractor={(item) => item.$id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No reports yet</Text>
          </View>
        }
      />
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'report' && styles.tabActive]}
          onPress={() => setActiveTab('report')}
        >
          <Text style={[styles.tabText, activeTab === 'report' && styles.tabTextActive]}>
            Report Problem
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'my-reports' && styles.tabActive]}
          onPress={() => setActiveTab('my-reports')}
        >
          <Text style={[styles.tabText, activeTab === 'my-reports' && styles.tabTextActive]}>
            My Reports
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        {activeTab === 'report' ? renderReportForm() : renderMyReports()}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  tab: {
    flex: 1,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: Colors.primary,
  },
  tabText: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    fontWeight: FontWeight.medium,
  },
  tabTextActive: {
    color: Colors.primary,
    fontWeight: FontWeight.bold,
  },
  content: {
    flex: 1,
    padding: Spacing.md,
  },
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
  categoryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  categoryChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: 20,
    backgroundColor: Colors.backgroundSecondary,
    marginBottom: Spacing.sm,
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
  photoContainer: {
    marginBottom: Spacing.md,
  },
  photoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.sm,
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: 8,
    marginBottom: Spacing.sm,
  },
  photoText: {
    fontSize: FontSize.md,
    color: Colors.text,
  },
  removeText: {
    fontSize: FontSize.lg,
    color: Colors.error,
    fontWeight: FontWeight.bold,
  },
  locationText: {
    fontSize: FontSize.md,
    color: Colors.text,
  },
  submitButton: {
    marginTop: Spacing.md,
    marginBottom: Spacing.xl,
  },
  listContent: {
    paddingBottom: Spacing.xl,
  },
  reportCard: {
    marginBottom: Spacing.md,
  },
  reportHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  priorityBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: 12,
  },
  priorityText: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.bold,
  },
  reportCategory: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    color: Colors.primary,
    marginBottom: Spacing.xs,
  },
  reportDescription: {
    fontSize: FontSize.md,
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  reportDate: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  adminNotesContainer: {
    marginTop: Spacing.sm,
    padding: Spacing.sm,
    backgroundColor: withOpacity(Colors.info, 0.06),
    borderRadius: 8,
  },
  adminNotesLabel: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
    color: Colors.info,
    marginBottom: Spacing.xs,
  },
  adminNotes: {
    fontSize: FontSize.sm,
    color: Colors.text,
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
