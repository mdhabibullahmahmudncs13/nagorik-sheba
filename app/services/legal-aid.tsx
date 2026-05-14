import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Alert,
  Linking,
} from 'react-native';
import { useAuth } from '../../contexts/AuthContext';
import { createApplication, getUserApplications } from '../../lib/database';
import { Application } from '../../lib/types';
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

type TabType = 'faq' | 'request' | 'emergency';

const LEGAL_FAQ = [
  {
    id: '1',
    category: 'Family Law',
    question: 'How do I file for divorce?',
    answer: 'You need to file a petition in the family court with valid grounds. Legal aid can help you with the process.',
  },
  {
    id: '2',
    category: 'Property Law',
    question: 'What are inheritance rights?',
    answer: 'Inheritance rights are governed by personal laws. Consult with our legal aid office for specific guidance.',
  },
  {
    id: '3',
    category: 'Criminal Law',
    question: 'What should I do if falsely accused?',
    answer: 'Contact a lawyer immediately and file a counter-complaint if necessary. Legal aid is available for those who cannot afford representation.',
  },
  {
    id: '4',
    category: 'Consumer Rights',
    question: 'How to file a consumer complaint?',
    answer: 'File a complaint with the consumer court within 2 years of the issue. We can guide you through the process.',
  },
];

const EMERGENCY_CONTACTS = [
  { id: '1', name: 'National Emergency', number: '999', icon: '🚨' },
  { id: '2', name: 'Legal Aid Hotline', number: '16430', icon: '⚖️' },
  { id: '3', name: 'Women & Children Helpline', number: '109', icon: '👩‍👧' },
  { id: '4', name: 'Anti-Corruption Hotline', number: '106', icon: '📞' },
];

const CASE_TYPES = [
  'Family Law',
  'Property Dispute',
  'Criminal Defense',
  'Consumer Rights',
  'Labor Rights',
  'Other',
];

const URGENCY_LEVELS = ['Low', 'Medium', 'High', 'Urgent'];

export default function LegalAidScreen() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>('faq');
  const [searchQuery, setSearchQuery] = useState('');
  const [caseType, setCaseType] = useState('Family Law');
  const [description, setDescription] = useState('');
  const [urgencyLevel, setUrgencyLevel] = useState<'Low' | 'Medium' | 'High' | 'Urgent'>('Medium');
  const [selectedFile, setSelectedFile] = useState<DocumentPicker.DocumentPickerAsset | null>(null);
  const [myRequests, setMyRequests] = useState<Application[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (activeTab === 'request') {
      fetchMyRequests();
    }
  }, [activeTab]);

  const fetchMyRequests = async () => {
    if (!user) return;

    try {
      setIsLoading(true);
      const applications = await getUserApplications(user.$id);
      const legalAidRequests = applications.filter((app) => app.type === 'legal_aid');
      setMyRequests(legalAidRequests);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to load requests');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileSelect = (file: DocumentPicker.DocumentPickerAsset) => {
    setSelectedFile(file);
  };

  const handleCall = (number: string) => {
    Linking.openURL(`tel:${number}`);
  };

  const handleSubmitRequest = async () => {
    if (!user) {
      Alert.alert('Error', 'You must be logged in to request legal aid');
      return;
    }

    if (!description.trim() || description.trim().length < 20) {
      Alert.alert('Required', 'Please provide a detailed description (at least 20 characters)');
      return;
    }

    try {
      setIsSubmitting(true);

      const applicationData = {
        case_type: caseType,
        case_description: description.trim(),
        urgency_level: urgencyLevel,
        supporting_documents: selectedFile ? [selectedFile.name] : [],
      };

      await createApplication('legal_aid', user.$id, user.name, applicationData);

      Alert.alert(
        'Success',
        'Your legal aid request has been submitted. Our team will contact you soon.',
        [
          {
            text: 'OK',
            onPress: () => {
              setCaseType('Family Law');
              setDescription('');
              setUrgencyLevel('Medium');
              setSelectedFile(null);
              fetchMyRequests();
            },
          },
        ]
      );
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to submit request');
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredFAQ = LEGAL_FAQ.filter(
    (item) =>
      item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.answer.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getUrgencyColor = (level: string) => {
    switch (level) {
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

  const renderFAQ = () => (
    <View>
      <Card elevated style={styles.searchCard}>
        <Input
          label="Search Legal FAQ"
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search by keyword..."
        />
      </Card>

      {filteredFAQ.map((item) => (
        <Card key={item.id} elevated style={styles.faqCard}>
          <Badge label={item.category} variant="info" size="small" />
          <Text style={styles.faqQuestion}>{item.question}</Text>
          <Text style={styles.faqAnswer}>{item.answer}</Text>
        </Card>
      ))}
    </View>
  );

  const renderRequestConsultation = () => (
    <View>
      <Card elevated style={styles.card}>
        <Text style={styles.sectionTitle}>Case Type</Text>
        <View style={styles.typeContainer}>
          {CASE_TYPES.map((type) => (
            <TouchableOpacity
              key={type}
              style={[
                styles.typeChip,
                caseType === type && styles.typeChipActive,
              ]}
              onPress={() => setCaseType(type)}
            >
              <Text
                style={[
                  styles.typeChipText,
                  caseType === type && styles.typeChipTextActive,
                ]}
              >
                {type}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </Card>

      <Card elevated style={styles.card}>
        <Text style={styles.sectionTitle}>Case Description *</Text>
        <Input
          label="Case Description"
          value={description}
          onChangeText={setDescription}
          placeholder="Describe your legal issue in detail..."
          multiline
        />
      </Card>

      <Card elevated style={styles.card}>
        <Text style={styles.sectionTitle}>Urgency Level</Text>
        <View style={styles.urgencyContainer}>
          {URGENCY_LEVELS.map((level) => (
            <TouchableOpacity
              key={level}
              style={[
                styles.urgencyChip,
                urgencyLevel === level && styles.urgencyChipActive,
                { borderColor: getUrgencyColor(level) },
              ]}
              onPress={() => setUrgencyLevel(level as any)}
            >
              <Text
                style={[
                  styles.urgencyChipText,
                  urgencyLevel === level && { color: getUrgencyColor(level) },
                ]}
              >
                {level}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </Card>

      <Card elevated style={styles.card}>
        <FileUploader
          label="Supporting Documents (Optional)"
          onFileSelect={handleFileSelect}
          acceptedTypes={['application/pdf', 'image/*']}
          maxSizeInMB={10}
        />
      </Card>

      
<Button
        title="Submit Request"
        onPress={handleSubmitRequest}
        loading={isSubmitting}
        disabled={isSubmitting}
        style={styles.submitButton}
      />

      {myRequests.length > 0 && (
        <View style={styles.requestsSection}>
          <Text style={styles.sectionTitle}>My Requests</Text>
          {myRequests.map((request) => (
            <Card key={request.$id} elevated style={styles.requestCard}>
              <View style={styles.requestHeader}>
                <Badge label={request.status} variant="warning" size="small" />
                <View
                  style={[
                    styles.urgencyBadge,
                    { backgroundColor: withOpacity(getUrgencyColor(request.data.urgency_level || 'Medium'), 0.12) },
                  ]}
                >
                  <Text
                    style={[
                      styles.urgencyBadgeText,
                      { color: getUrgencyColor(request.data.urgency_level || 'Medium') },
                    ]}
                  >
                    {request.data.urgency_level || 'Medium'}
                  </Text>
                </View>
              </View>
              <Text style={styles.requestType}>{request.data.case_type}</Text>
              <Text style={styles.requestDescription} numberOfLines={2}>
                {request.data.case_description}
              </Text>
            </Card>
          ))}
        </View>
      )}
    </View>
  );

  const renderEmergencyContacts = () => (
    <View>
      <Card elevated style={styles.infoCard}>
        <Text style={styles.infoTitle}>ℹ️ Emergency Legal Assistance</Text>
        <Text style={styles.infoText}>
          For urgent legal matters, contact the numbers below. All services are available 24/7.
        </Text>
      </Card>

      {EMERGENCY_CONTACTS.map((contact) => (
        <Card key={contact.id} elevated style={styles.contactCard}>
          <View style={styles.contactInfo}>
            <Text style={styles.contactIcon}>{contact.icon}</Text>
            <View style={styles.contactDetails}>
              <Text style={styles.contactName}>{contact.name}</Text>
              <Text style={styles.contactNumber}>{contact.number}</Text>
            </View>
          </View>
          
<Button
            title="Call"
            variant="primary"
            size="small"
            onPress={() => handleCall(contact.number)}
          />
        </Card>
      ))}
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Legal Aid Services</Text>
        <Text style={styles.headerSubtitle}>Free legal assistance for citizens</Text>
      </View>

      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'faq' && styles.tabActive]}
          onPress={() => setActiveTab('faq')}
        >
          <Text style={[styles.tabText, activeTab === 'faq' && styles.tabTextActive]}>
            Legal FAQ
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'request' && styles.tabActive]}
          onPress={() => setActiveTab('request')}
        >
          <Text style={[styles.tabText, activeTab === 'request' && styles.tabTextActive]}>
            Request Aid
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'emergency' && styles.tabActive]}
          onPress={() => setActiveTab('emergency')}
        >
          <Text style={[styles.tabText, activeTab === 'emergency' && styles.tabTextActive]}>
            Emergency
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        {activeTab === 'faq' && renderFAQ()}
        {activeTab === 'request' && renderRequestConsultation()}
        {activeTab === 'emergency' && renderEmergencyContacts()}
      </ScrollView>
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
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontWeight: FontWeight.medium,
  },
  tabTextActive: {
    color: Colors.primary,
    fontWeight: FontWeight.bold,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: Spacing.md,
  },
  searchCard: {
    marginBottom: Spacing.md,
  },
  faqCard: {
    marginBottom: Spacing.md,
  },
  faqQuestion: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.text,
    marginTop: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  faqAnswer: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    lineHeight: 20,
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
  typeChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: 20,
    backgroundColor: Colors.backgroundSecondary,
    marginBottom: Spacing.sm,
  },
  typeChipActive: {
    backgroundColor: Colors.primary,
  },
  typeChipText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontWeight: FontWeight.medium,
  },
  typeChipTextActive: {
    color: Colors.white,
  },
  urgencyContainer: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  urgencyChip: {
    flex: 1,
    paddingVertical: Spacing.sm,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: 'center',
  },
  urgencyChipActive: {
    backgroundColor: Colors.backgroundSecondary,
  },
  urgencyChipText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontWeight: FontWeight.medium,
  },
  submitButton: {
    marginTop: Spacing.md,
    marginBottom: Spacing.xl,
  },
  requestsSection: {
    marginTop: Spacing.lg,
  },
  requestCard: {
    marginBottom: Spacing.md,
  },
  requestHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  urgencyBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: 12,
  },
  urgencyBadgeText: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.bold,
  },
  requestType: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    color: Colors.primary,
    marginBottom: Spacing.xs,
  },
  requestDescription: {
    fontSize: FontSize.md,
    color: Colors.text,
  },
  infoCard: {
    backgroundColor: withOpacity(Colors.info, 0.06),
    borderLeftWidth: 4,
    borderLeftColor: Colors.info,
    marginBottom: Spacing.lg,
  },
  infoTitle: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    color: Colors.info,
    marginBottom: Spacing.sm,
  },
  infoText: {
    fontSize: FontSize.sm,
    color: Colors.text,
    lineHeight: 20,
  },
  contactCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  contactInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  contactIcon: {
    fontSize: 32,
    marginRight: Spacing.md,
  },
  contactDetails: {
    flex: 1,
  },
  contactName: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  contactNumber: {
    fontSize: FontSize.lg,
    color: Colors.primary,
    fontWeight: FontWeight.bold,
  },
});
