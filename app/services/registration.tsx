import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as DocumentPicker from 'expo-document-picker';
import { useAuth } from '../../contexts/AuthContext';
import { createApplication } from '../../lib/database';
import { ApplicationType } from '../../lib/types';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { Card } from '../../components/Card';
import { FileUploader } from '../../components/FileUploader';
import { Colors, withOpacity } from '../../constants/colors';
import { FontSize, FontWeight } from '../../constants/typography';
import { Spacing } from '../../constants/spacing';

type RegistrationType = 'birth' | 'death' | 'correction';

export default function RegistrationScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<RegistrationType>('birth');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Birth Registration State
  const [childName, setChildName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [placeOfBirth, setPlaceOfBirth] = useState('');
  const [fatherName, setFatherName] = useState('');
  const [fatherNid, setFatherNid] = useState('');
  const [motherName, setMotherName] = useState('');
  const [motherNid, setMotherNid] = useState('');

  // Death Registration State
  const [deceasedName, setDeceasedName] = useState('');
  const [deceasedNid, setDeceasedNid] = useState('');
  const [dateOfDeath, setDateOfDeath] = useState('');
  const [placeOfDeath, setPlaceOfDeath] = useState('');
  const [causeOfDeath, setCauseOfDeath] = useState('');

  // Correction State
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [correctionType, setCorrectionType] = useState('');
  const [currentInfo, setCurrentInfo] = useState('');
  const [correctedInfo, setCorrectedInfo] = useState('');

  // Common State
  const [selectedFile, setSelectedFile] = useState<DocumentPicker.DocumentPickerAsset | null>(null);

  const handleFileSelect = (file: DocumentPicker.DocumentPickerAsset) => {
    setSelectedFile(file);
  };

  const resetForm = () => {
    setChildName('');
    setDateOfBirth('');
    setPlaceOfBirth('');
    setFatherName('');
    setFatherNid('');
    setMotherName('');
    setMotherNid('');
    setDeceasedName('');
    setDeceasedNid('');
    setDateOfDeath('');
    setPlaceOfDeath('');
    setCauseOfDeath('');
    setRegistrationNumber('');
    setCorrectionType('');
    setCurrentInfo('');
    setCorrectedInfo('');
    setSelectedFile(null);
  };

  const validateBirthForm = () => {
    if (!childName.trim()) {
      Alert.alert('Required', 'Please enter child name');
      return false;
    }
    if (!dateOfBirth.trim()) {
      Alert.alert('Required', 'Please enter date of birth');
      return false;
    }
    if (!placeOfBirth.trim()) {
      Alert.alert('Required', 'Please enter place of birth');
      return false;
    }
    if (!fatherName.trim() || !motherName.trim()) {
      Alert.alert('Required', 'Please enter both parent names');
      return false;
    }
    if (!fatherNid.trim() || !motherNid.trim()) {
      Alert.alert('Required', 'Please enter both parent NIDs');
      return false;
    }
    if (!selectedFile) {
      Alert.alert('Required', 'Please upload supporting documents');
      return false;
    }
    return true;
  };

  const validateDeathForm = () => {
    if (!deceasedName.trim()) {
      Alert.alert('Required', 'Please enter deceased name');
      return false;
    }
    if (!deceasedNid.trim()) {
      Alert.alert('Required', 'Please enter deceased NID');
      return false;
    }
    if (!dateOfDeath.trim()) {
      Alert.alert('Required', 'Please enter date of death');
      return false;
    }
    if (!placeOfDeath.trim()) {
      Alert.alert('Required', 'Please enter place of death');
      return false;
    }
    if (!causeOfDeath.trim()) {
      Alert.alert('Required', 'Please enter cause of death');
      return false;
    }
    if (!selectedFile) {
      Alert.alert('Required', 'Please upload supporting documents');
      return false;
    }
    return true;
  };

  const validateCorrectionForm = () => {
    if (!registrationNumber.trim()) {
      Alert.alert('Required', 'Please enter registration number');
      return false;
    }
    if (!correctionType.trim()) {
      Alert.alert('Required', 'Please enter correction type');
      return false;
    }
    if (!currentInfo.trim()) {
      Alert.alert('Required', 'Please enter current information');
      return false;
    }
    if (!correctedInfo.trim()) {
      Alert.alert('Required', 'Please enter corrected information');
      return false;
    }
    if (!selectedFile) {
      Alert.alert('Required', 'Please upload supporting documents');
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!user) {
      Alert.alert('Error', 'You must be logged in to submit an application');
      return;
    }

    let isValid = false;
    let applicationType: ApplicationType;
    let applicationData: any = {};

    if (activeTab === 'birth') {
      isValid = validateBirthForm();
      if (!isValid || !selectedFile) return;

      applicationType = 'birth_registration';
      applicationData = {
        child_name: childName,
        date_of_birth: dateOfBirth,
        place_of_birth: placeOfBirth,
        father_name: fatherName,
        father_nid: fatherNid,
        mother_name: motherName,
        mother_nid: motherNid,
        document_id: selectedFile.name,
      };
    } else if (activeTab === 'death') {
      isValid = validateDeathForm();
      if (!isValid || !selectedFile) return;

      applicationType = 'death_registration';
      applicationData = {
        deceased_name: deceasedName,
        deceased_nid: deceasedNid,
        date_of_death: dateOfDeath,
        place_of_death: placeOfDeath,
        cause_of_death: causeOfDeath,
        document_id: selectedFile.name,
      };
    } else {
      isValid = validateCorrectionForm();
      if (!isValid || !selectedFile) return;

      applicationType = 'correction_application';
      applicationData = {
        registration_number: registrationNumber,
        correction_type: correctionType,
        current_information: currentInfo,
        corrected_information: correctedInfo,
        document_id: selectedFile.name,
      };
    }

    try {
      setIsSubmitting(true);

      const application = await createApplication(
        applicationType,
        user.$id,
        user.name,
        applicationData
      );

      Alert.alert(
        'Success',
        `Your ${activeTab} registration application has been submitted successfully!\n\nApplication ID: ${application.$id}`,
        [
          {
            text: 'OK',
            onPress: () => {
              resetForm();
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

  const renderBirthForm = () => (
    <View>
      <Card elevated style={styles.card}>
        <Text style={styles.sectionTitle}>Child Information</Text>
        <Input
          label="Child Name *"
          value={childName}
          onChangeText={setChildName}
          placeholder="Enter child's full name"
        />
        <Input
          label="Date of Birth *"
          value={dateOfBirth}
          onChangeText={setDateOfBirth}
          placeholder="DD/MM/YYYY"
        />
        <Input
          label="Place of Birth *"
          value={placeOfBirth}
          onChangeText={setPlaceOfBirth}
          placeholder="Hospital/Home address"
        />
      </Card>

      <Card elevated style={styles.card}>
        <Text style={styles.sectionTitle}>Father Information</Text>
        <Input
          label="Father Name *"
          value={fatherName}
          onChangeText={setFatherName}
          placeholder="Enter father's full name"
        />
        <Input
          label="Father NID *"
          value={fatherNid}
          onChangeText={setFatherNid}
          placeholder="10/13/17 digit NID"
          keyboardType="numeric"
        />
      </Card>

      <Card elevated style={styles.card}>
        <Text style={styles.sectionTitle}>Mother Information</Text>
        <Input
          label="Mother Name *"
          value={motherName}
          onChangeText={setMotherName}
          placeholder="Enter mother's full name"
        />
        <Input
          label="Mother NID *"
          value={motherNid}
          onChangeText={setMotherNid}
          placeholder="10/13/17 digit NID"
          keyboardType="numeric"
        />
      </Card>

      <Card elevated style={styles.card}>
        <FileUploader
          label="Supporting Documents *"
          onFileSelect={handleFileSelect}
          acceptedTypes={['application/pdf', 'image/*']}
          maxSizeInMB={10}
        />
      </Card>
    </View>
  );

  const renderDeathForm = () => (
    <View>
      <Card elevated style={styles.card}>
        <Text style={styles.sectionTitle}>Deceased Information</Text>
        <Input
          label="Deceased Name *"
          value={deceasedName}
          onChangeText={setDeceasedName}
          placeholder="Enter deceased's full name"
        />
        <Input
          label="Deceased NID *"
          value={deceasedNid}
          onChangeText={setDeceasedNid}
          placeholder="10/13/17 digit NID"
          keyboardType="numeric"
        />
        <Input
          label="Date of Death *"
          value={dateOfDeath}
          onChangeText={setDateOfDeath}
          placeholder="DD/MM/YYYY"
        />
        <Input
          label="Place of Death *"
          value={placeOfDeath}
          onChangeText={setPlaceOfDeath}
          placeholder="Hospital/Home address"
        />
        <Input
          label="Cause of Death *"
          value={causeOfDeath}
          onChangeText={setCauseOfDeath}
          placeholder="Medical cause or circumstances"
          multiline
        />
      </Card>

      <Card elevated style={styles.card}>
        <FileUploader
          label="Supporting Documents *"
          onFileSelect={handleFileSelect}
          acceptedTypes={['application/pdf', 'image/*']}
          maxSizeInMB={10}
        />
      </Card>
    </View>
  );

  const renderCorrectionForm = () => (
    <View>
      <Card elevated style={styles.card}>
        <Text style={styles.sectionTitle}>Correction Details</Text>
        <Input
          label="Registration Number *"
          value={registrationNumber}
          onChangeText={setRegistrationNumber}
          placeholder="Enter existing registration number"
        />
        <Input
          label="Correction Type *"
          value={correctionType}
          onChangeText={setCorrectionType}
          placeholder="e.g., Name spelling, Date correction"
        />
        <Input
          label="Current Information *"
          value={currentInfo}
          onChangeText={setCurrentInfo}
          placeholder="What is currently recorded"
          multiline
        />
        <Input
          label="Corrected Information *"
          value={correctedInfo}
          onChangeText={setCorrectedInfo}
          placeholder="What it should be"
          multiline
        />
      </Card>

      <Card elevated style={styles.card}>
        <FileUploader
          label="Supporting Documents *"
          onFileSelect={handleFileSelect}
          acceptedTypes={['application/pdf', 'image/*']}
          maxSizeInMB={10}
        />
      </Card>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Registration Services</Text>
        <Text style={styles.headerSubtitle}>Birth, Death & Correction</Text>
      </View>

      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'birth' && styles.tabActive]}
          onPress={() => setActiveTab('birth')}
        >
          <Text style={[styles.tabText, activeTab === 'birth' && styles.tabTextActive]}>
            Birth
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'death' && styles.tabActive]}
          onPress={() => setActiveTab('death')}
        >
          <Text style={[styles.tabText, activeTab === 'death' && styles.tabTextActive]}>
            Death
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'correction' && styles.tabActive]}
          onPress={() => setActiveTab('correction')}
        >
          <Text style={[styles.tabText, activeTab === 'correction' && styles.tabTextActive]}>
            Correction
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        {activeTab === 'birth' && renderBirthForm()}
        {activeTab === 'death' && renderDeathForm()}
        {activeTab === 'correction' && renderCorrectionForm()}

        
<Button
          title="Submit Application"
          onPress={handleSubmit}
          loading={isSubmitting}
          disabled={isSubmitting}
          style={styles.submitButton}
        />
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
  },
  contentContainer: {
    padding: Spacing.md,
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
  submitButton: {
    marginTop: Spacing.md,
    marginBottom: Spacing.xl,
  },
});
