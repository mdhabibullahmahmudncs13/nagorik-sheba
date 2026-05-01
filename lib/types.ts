// User types
export interface User {
  $id: string;
  name: string;
  email?: string;
  phone: string;
  nid: string;
  address: string;
  role: 'citizen' | 'admin';
  $createdAt: string;
  $updatedAt: string;
}

// Application types
export type ApplicationType =
  | 'character_certificate'
  | 'national_certificate'
  | 'income_certificate'
  | 'unmarried_certificate'
  | 'family_certificate'
  | 'birth_registration'
  | 'death_registration'
  | 'correction_application'
  | 'attestation'
  | 'old_age_allowance'
  | 'widows_allowance'
  | 'poverty_allowance'
  | 'education_assistance'
  | 'legal_aid';

export type ApplicationStatus = 'Pending' | 'Approved' | 'Rejected' | 'Ready_to_Collect';

export interface ApplicationData {
  purpose?: string;
  photo_id?: string;
  child_name?: string;
  date_of_birth?: string;
  place_of_birth?: string;
  father_name?: string;
  father_nid?: string;
  mother_name?: string;
  mother_nid?: string;
  deceased_name?: string;
  deceased_nid?: string;
  date_of_death?: string;
  place_of_death?: string;
  cause_of_death?: string;
  registration_number?: string;
  correction_type?: string;
  current_information?: string;
  corrected_information?: string;
  document_type?: string;
  document_id?: string;
  date_needed?: string;
  allowance_category?: string;
  eligibility_proof?: string;
  case_type?: string;
  case_description?: string;
  urgency_level?: 'Low' | 'Medium' | 'High' | 'Urgent';
  supporting_documents?: string[];
}

export interface Application {
  $id: string;
  type: ApplicationType;
  applicant_id: string;
  applicant_name: string;
  status: ApplicationStatus;
  submission_date: string;
  data: ApplicationData;
  admin_comment?: string;
  admin_id?: string;
  processed_date?: string;
  $createdAt: string;
  $updatedAt: string;
}

// Notice types
export type NoticeCategory = 'General' | 'Urgent' | 'Government' | 'Event';

export interface Notice {
  $id: string;
  title: string;
  body: string;
  category: NoticeCategory;
  published: boolean;
  created_date: string;
  author_id: string;
  author_name: string;
  $createdAt: string;
  $updatedAt: string;
}

// Allowance types
export type AllowanceCategory =
  | 'old_age_allowance'
  | 'widows_allowance'
  | 'poverty_allowance'
  | 'education_assistance';

export interface Allowance {
  $id: string;
  category: AllowanceCategory;
  beneficiary_name: string;
  nid: string;
  amount?: number;
  items?: string;
  start_date: string;
  status: 'Active' | 'Inactive';
  $createdAt: string;
  $updatedAt: string;
}

// Problem types
export type ProblemCategory =
  | 'road_damage'
  | 'water_supply'
  | 'electricity'
  | 'sanitation'
  | 'street_light'
  | 'garbage'
  | 'other';

export type ProblemStatus = 'Reported' | 'In_Progress' | 'Resolved' | 'Closed';
export type ProblemPriority = 'Low' | 'Medium' | 'High' | 'Urgent';

export interface Problem {
  $id: string;
  category: ProblemCategory;
  description: string;
  location: {
    latitude: number;
    longitude: number;
    address?: string;
  };
  photos: string[];
  status: ProblemStatus;
  priority: ProblemPriority;
  reporter_id: string;
  reporter_name: string;
  reported_date: string;
  resolved_date?: string;
  admin_notes?: string;
  $createdAt: string;
  $updatedAt: string;
}

// Appointment types
export type AppointmentStatus = 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled';

export interface Appointment {
  $id: string;
  doctor_id: string;
  doctor_name: string;
  patient_id: string;
  patient_name: string;
  date: string;
  time: string;
  reason: string;
  status: AppointmentStatus;
  $createdAt: string;
  $updatedAt: string;
}

// Heir types
export interface Heir {
  $id: string;
  family_id: string;
  nid: string;
  heir_name: string;
  relationship: string;
  succession_order: number;
  parent_id?: string;
  $createdAt: string;
  $updatedAt: string;
}

// Doctor types
export interface TimeSlot {
  start: string;
  end: string;
}

export interface Doctor {
  $id: string;
  name: string;
  specialization: string;
  available_days: string[];
  available_times: TimeSlot[];
  contact: string;
  $createdAt: string;
  $updatedAt: string;
}

// Auth types
export interface RegisterData {
  name: string;
  phone: string;
  nid: string;
  address: string;
  email?: string;
  password: string;
  confirmPassword: string;
}

export interface LoginData {
  email: string;
  password: string;
}

// Service item type
export interface ServiceItem {
  id: string;
  title: string;
  icon: string;
  route: string;
}
