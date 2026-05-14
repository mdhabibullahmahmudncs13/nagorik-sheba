import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Alert,
} from 'react-native';
import { useAuth } from '../../contexts/AuthContext';
import {
  getAllDoctors,
  getDoctorAppointments,
  createAppointment,
  getUserAppointments,
} from '../../lib/database';
import { Doctor, Appointment } from '../../lib/types';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { Card } from '../../components/Card';
import { Badge } from '../../components/Badge';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { Colors, withOpacity } from '../../constants/colors';
import { FontSize, FontWeight } from '../../constants/typography';
import { Spacing } from '../../constants/spacing';

type TabType = 'tips' | 'book' | 'appointments';

const HEALTH_TIPS = [
  {
    id: '1',
    category: 'General Health',
    title: 'Stay Hydrated',
    content: 'Drink at least 8 glasses of water daily for optimal health.',
  },
  {
    id: '2',
    category: 'Nutrition',
    title: 'Balanced Diet',
    content: 'Include fruits, vegetables, proteins, and whole grains in your meals.',
  },
  {
    id: '3',
    category: 'Exercise',
    title: 'Regular Physical Activity',
    content: 'Aim for at least 30 minutes of moderate exercise daily.',
  },
  {
    id: '4',
    category: 'Mental Health',
    title: 'Manage Stress',
    content: 'Practice meditation, yoga, or deep breathing exercises.',
  },
];

export default function HealthcareScreen() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>('tips');
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [appointmentDate, setAppointmentDate] = useState('');
  const [appointmentTime, setAppointmentTime] = useState('');
  const [reason, setReason] = useState('');
  const [myAppointments, setMyAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (activeTab === 'book') {
      fetchDoctors();
    } else if (activeTab === 'appointments') {
      fetchMyAppointments();
    }
  }, [activeTab]);

  const fetchDoctors = async () => {
    try {
      setIsLoading(true);
      const doctorsList = await getAllDoctors();
      setDoctors(doctorsList);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to load doctors');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchMyAppointments = async () => {
    if (!user) return;
    
    try {
      setIsLoading(true);
      const appointments = await getUserAppointments(user.$id);
      setMyAppointments(appointments);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to load appointments');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBookAppointment = async () => {
    if (!user) {
      Alert.alert('Error', 'You must be logged in to book an appointment');
      return;
    }

    if (!selectedDoctor) {
      Alert.alert('Required', 'Please select a doctor');
      return;
    }

    if (!appointmentDate.trim()) {
      Alert.alert('Required', 'Please enter appointment date');
      return;
    }

    if (!appointmentTime.trim()) {
      Alert.alert('Required', 'Please enter appointment time');
      return;
    }

    if (!reason.trim() || reason.trim().length < 10) {
      Alert.alert('Required', 'Please enter reason (at least 10 characters)');
      return;
    }

    try {
      setIsSubmitting(true);

      // Check if time slot is available
      const existingAppointments = await getDoctorAppointments(
        selectedDoctor.$id,
        appointmentDate
      );

      const isTimeSlotTaken = existingAppointments.some(
        (apt) => apt.time === appointmentTime && apt.status !== 'Cancelled'
      );

      if (isTimeSlotTaken) {
        Alert.alert('Unavailable', 'This time slot is already booked. Please choose another time.');
        return;
      }

      await createAppointment(
        selectedDoctor.$id,
        selectedDoctor.name,
        user.$id,
        user.name,
        appointmentDate,
        appointmentTime,
        reason
      );

      Alert.alert(
        'Success',
        'Your appointment has been booked successfully! You will receive a confirmation soon.',
        [
          {
            text: 'OK',
            onPress: () => {
              setSelectedDoctor(null);
              setAppointmentDate('');
              setAppointmentTime('');
              setReason('');
              setActiveTab('appointments');
            },
          },
        ]
      );
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to book appointment');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'Pending':
        return 'warning';
      case 'Confirmed':
        return 'info';
      case 'Completed':
        return 'success';
      case 'Cancelled':
        return 'error';
      default:
        return 'info';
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

  const filteredTips = HEALTH_TIPS.filter(
    (tip) =>
      tip.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tip.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tip.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderHealthTips = () => (
    <View>
      <Card elevated style={styles.searchCard}>
        <Input
          label="Search Health Tips"
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search by keyword..."
        />
      </Card>

      {filteredTips.map((tip) => (
        <Card key={tip.id} elevated style={styles.tipCard}>
          <Badge label={tip.category} variant="info" size="small" />
          <Text style={styles.tipTitle}>{tip.title}</Text>
          <Text style={styles.tipContent}>{tip.content}</Text>
        </Card>
      ))}
    </View>
  );

  const renderBookAppointment = () => {
    if (isLoading) {
      return <LoadingSpinner message="Loading doctors..." />;
    }

    return (
      <View>
        <Card elevated style={styles.card}>
          <Text style={styles.sectionTitle}>Select Doctor</Text>
          {doctors.map((doctor) => (
            <TouchableOpacity
              key={doctor.$id}
              style={[
                styles.doctorItem,
                selectedDoctor?.$id === doctor.$id && styles.doctorItemSelected,
              ]}
              onPress={() => setSelectedDoctor(doctor)}
            >
              <View style={styles.doctorInfo}>
                <Text style={styles.doctorName}>{doctor.name}</Text>
                <Text style={styles.doctorSpecialization}>{doctor.specialization}</Text>
                <Text style={styles.doctorAvailability}>
                  Available: {doctor.available_days.join(', ')}
                </Text>
              </View>
              {selectedDoctor?.$id === doctor.$id && (
                <Text style={styles.checkmark}>✓</Text>
              )}
            </TouchableOpacity>
          ))}
        </Card>

        {selectedDoctor && (
          <>
            <Card elevated style={styles.card}>
              <Text style={styles.sectionTitle}>Appointment Details</Text>
              <Input
                label="Date *"
                value={appointmentDate}
                onChangeText={setAppointmentDate}
                placeholder="DD/MM/YYYY"
              />
              <Input
                label="Time *"
                value={appointmentTime}
                onChangeText={setAppointmentTime}
                placeholder="HH:MM AM/PM"
              />
              <Input
                label="Reason for Visit *"
                value={reason}
                onChangeText={setReason}
                placeholder="Describe your health concern..."
                multiline
              />
            </Card>

            
<Button
              title="Book Appointment"
              onPress={handleBookAppointment}
              loading={isSubmitting}
              disabled={isSubmitting}
              style={styles.submitButton}
            />
          </>
        )}
      </View>
    );
  };

  const renderMyAppointments = () => {
    if (isLoading) {
      return <LoadingSpinner message="Loading appointments..." />;
    }

    if (myAppointments.length === 0) {
      return (
        <Card elevated>
          <Text style={styles.emptyText}>No appointments yet</Text>
        </Card>
      );
    }

    return (
      <FlatList
        data={myAppointments}
        keyExtractor={(item) => item.$id}
        renderItem={({ item }) => (
          <Card elevated style={styles.appointmentCard}>
            <View style={styles.appointmentHeader}>
              <Badge label={item.status} variant={getStatusVariant(item.status)} size="small" />
              <Text style={styles.appointmentDate}>{item.date}</Text>
            </View>
            <Text style={styles.doctorName}>Dr. {item.doctor_name}</Text>
            <Text style={styles.appointmentTime}>Time: {item.time}</Text>
            <Text style={styles.appointmentReason} numberOfLines={2}>
              {item.reason}
            </Text>
          </Card>
        )}
      />
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Healthcare Services</Text>
        <Text style={styles.headerSubtitle}>Health tips & appointments</Text>
      </View>

      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'tips' && styles.tabActive]}
          onPress={() => setActiveTab('tips')}
        >
          <Text style={[styles.tabText, activeTab === 'tips' && styles.tabTextActive]}>
            Health Tips
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'book' && styles.tabActive]}
          onPress={() => setActiveTab('book')}
        >
          <Text style={[styles.tabText, activeTab === 'book' && styles.tabTextActive]}>
            Book Appointment
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'appointments' && styles.tabActive]}
          onPress={() => setActiveTab('appointments')}
        >
          <Text style={[styles.tabText, activeTab === 'appointments' && styles.tabTextActive]}>
            My Appointments
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        {activeTab === 'tips' && renderHealthTips()}
        {activeTab === 'book' && renderBookAppointment()}
        {activeTab === 'appointments' && renderMyAppointments()}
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
  tipCard: {
    marginBottom: Spacing.md,
  },
  tipTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.text,
    marginTop: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  tipContent: {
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
  doctorItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.sm,
  },
  doctorItemSelected: {
    borderColor: Colors.primary,
    backgroundColor: withOpacity(Colors.primary, 0.06),
  },
  doctorInfo: {
    flex: 1,
  },
  doctorName: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  doctorSpecialization: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  doctorAvailability: {
    fontSize: FontSize.xs,
    color: Colors.info,
  },
  checkmark: {
    fontSize: 24,
    color: Colors.primary,
  },
  submitButton: {
    marginTop: Spacing.md,
    marginBottom: Spacing.xl,
  },
  appointmentCard: {
    marginBottom: Spacing.md,
  },
  appointmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  appointmentDate: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  appointmentTime: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  appointmentReason: {
    fontSize: FontSize.md,
    color: Colors.text,
  },
  emptyText: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    textAlign: 'center',
    padding: Spacing.lg,
  },
});
