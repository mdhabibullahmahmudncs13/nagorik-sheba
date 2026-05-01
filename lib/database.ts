import { ID, Query as AppwriteQuery } from 'react-native-appwrite';
import {
  databases,
  DATABASE_ID,
  APPLICATIONS_COLLECTION_ID,
  NOTICES_COLLECTION_ID,
  ALLOWANCES_COLLECTION_ID,
  PROBLEMS_COLLECTION_ID,
  APPOINTMENTS_COLLECTION_ID,
  HEIRS_COLLECTION_ID,
  DOCTORS_COLLECTION_ID,
  USERS_COLLECTION_ID,
  Query,
} from './appwrite';
import type {
  Application,
  ApplicationData,
  ApplicationStatus,
  ApplicationType,
  Notice,
  NoticeCategory,
  Allowance,
  AllowanceCategory,
  Problem,
  Appointment,
  Heir,
  Doctor,
} from './types';

// Helper to safely cast Appwrite documents to our types
function cast<T>(value: unknown): T {
  return value as T;
}

// ============================================================================
// Application Management Functions
// ============================================================================

/**
 * Create a new application
 */
export async function createApplication(
  type: ApplicationType,
  applicantId: string,
  applicantName: string,
  data: ApplicationData
): Promise<Application> {
  const application = await databases.createDocument(
    DATABASE_ID,
    APPLICATIONS_COLLECTION_ID,
    ID.unique(),
    {
      type,
      applicant_id: applicantId,
      applicant_name: applicantName,
      status: 'Pending' as ApplicationStatus,
      submission_date: new Date().toISOString(),
      data: JSON.stringify(data),
    }
  );

  return {
    ...application,
    data: JSON.parse(application.data),
  } as unknown as Application;
}

/**
 * Get all applications for a specific user
 */
export async function getUserApplications(
  userId: string,
  limit: number = 50,
  offset: number = 0
): Promise<Application[]> {
  const response = await databases.listDocuments(
    DATABASE_ID,
    APPLICATIONS_COLLECTION_ID,
    [
      Query.equal('applicant_id', userId),
      Query.orderDesc('submission_date'),
      Query.limit(limit),
      Query.offset(offset),
    ]
  );

  return response.documents.map((doc) => ({
    ...doc,
    data: JSON.parse(doc.data),
  })) as unknown as Application[];
}

/**
 * Get applications by status (for admin)
 */
export async function getApplicationsByStatus(
  status: ApplicationStatus,
  limit: number = 50,
  offset: number = 0
): Promise<Application[]> {
  const response = await databases.listDocuments(
    DATABASE_ID,
    APPLICATIONS_COLLECTION_ID,
    [
      Query.equal('status', status),
      Query.orderDesc('submission_date'),
      Query.limit(limit),
      Query.offset(offset),
    ]
  );

  return response.documents.map((doc) => ({
    ...doc,
    data: JSON.parse(doc.data),
  })) as unknown as Application[];
}

/**
 * Update application status (admin only)
 */
export async function updateApplicationStatus(
  applicationId: string,
  status: ApplicationStatus,
  adminId: string,
  adminComment?: string
): Promise<Application> {
  const application = await databases.updateDocument(
    DATABASE_ID,
    APPLICATIONS_COLLECTION_ID,
    applicationId,
    {
      status,
      admin_id: adminId,
      admin_comment: adminComment || '',
      processed_date: new Date().toISOString(),
    }
  );

  return {
    ...application,
    data: JSON.parse(application.data),
  } as unknown as Application;
}

// ============================================================================
// Notice Management Functions
// ============================================================================

/**
 * Get published notices with optional category filter
 */
export async function getPublishedNotices(
  category?: NoticeCategory,
  limit: number = 50,
  offset: number = 0
): Promise<Notice[]> {
  const queries = [
    Query.equal('published', true),
    Query.orderDesc('created_date'),
    Query.limit(limit),
    Query.offset(offset),
  ];

  if (category) {
    queries.unshift(Query.equal('category', category));
  }

  const response = await databases.listDocuments(
    DATABASE_ID,
    NOTICES_COLLECTION_ID,
    queries
  );

  return response.documents as unknown as Notice[];
}

/**
 * Get the latest published notice
 */
export async function getLatestNotice(): Promise<Notice | null> {
  const response = await databases.listDocuments(
    DATABASE_ID,
    NOTICES_COLLECTION_ID,
    [
      Query.equal('published', true),
      Query.orderDesc('created_date'),
      Query.limit(1),
    ]
  );

  return response.documents.length > 0 ? (response.documents[0] as unknown as Notice) : null;
}

/**
 * Create a new notice (admin only)
 */
export async function createNotice(
  title: string,
  body: string,
  category: NoticeCategory,
  authorId: string,
  authorName: string,
  published: boolean = false
): Promise<Notice> {
  const notice = await databases.createDocument(
    DATABASE_ID,
    NOTICES_COLLECTION_ID,
    ID.unique(),
    {
      title,
      body,
      category,
      published,
      created_date: new Date().toISOString(),
      author_id: authorId,
      author_name: authorName,
    }
  );

  return notice as unknown as Notice;
}

/**
 * Update a notice (admin only)
 */
export async function updateNotice(
  noticeId: string,
  updates: Partial<Omit<Notice, '$id' | '$createdAt' | '$updatedAt'>>
): Promise<Notice> {
  const notice = await databases.updateDocument(
    DATABASE_ID,
    NOTICES_COLLECTION_ID,
    noticeId,
    updates
  );

  return notice as unknown as Notice;
}

/**
 * Delete a notice (admin only)
 */
export async function deleteNotice(noticeId: string): Promise<void> {
  await databases.deleteDocument(
    DATABASE_ID,
    NOTICES_COLLECTION_ID,
    noticeId
  );
}

// ============================================================================
// Allowance Management Functions
// ============================================================================

/**
 * Get allowances by category with optional status filter
 */
export async function getAllowancesByCategory(
  category: AllowanceCategory,
  status?: 'Active' | 'Inactive',
  limit: number = 50,
  offset: number = 0
): Promise<Allowance[]> {
  const queries = [
    Query.equal('category', category),
    Query.limit(limit),
    Query.offset(offset),
  ];

  if (status) {
    queries.unshift(Query.equal('status', status));
  }

  const response = await databases.listDocuments(
    DATABASE_ID,
    ALLOWANCES_COLLECTION_ID,
    queries
  );

  return response.documents as unknown as Allowance[];
}

/**
 * Search allowances by beneficiary name or NID
 */
export async function searchAllowances(
  searchTerm: string,
  limit: number = 50
): Promise<Allowance[]> {
  const response = await databases.listDocuments(
    DATABASE_ID,
    ALLOWANCES_COLLECTION_ID,
    [
      Query.search('beneficiary_name', searchTerm),
      Query.limit(limit),
    ]
  );

  return response.documents as unknown as Allowance[];
}

/**
 * Create a new allowance (admin only)
 */
export async function createAllowance(
  data: Omit<Allowance, '$id' | '$createdAt' | '$updatedAt'>
): Promise<Allowance> {
  const allowance = await databases.createDocument(
    DATABASE_ID,
    ALLOWANCES_COLLECTION_ID,
    ID.unique(),
    data
  );

  return allowance as unknown as Allowance;
}

/**
 * Update an allowance (admin only)
 */
export async function updateAllowance(
  allowanceId: string,
  updates: Partial<Omit<Allowance, '$id' | '$createdAt' | '$updatedAt'>>
): Promise<Allowance> {
  const allowance = await databases.updateDocument(
    DATABASE_ID,
    ALLOWANCES_COLLECTION_ID,
    allowanceId,
    updates
  );

  return allowance as unknown as Allowance;
}

/**
 * Delete an allowance (admin only)
 */
export async function deleteAllowance(allowanceId: string): Promise<void> {
  await databases.deleteDocument(
    DATABASE_ID,
    ALLOWANCES_COLLECTION_ID,
    allowanceId
  );
}

// ============================================================================
// Problem Reporting Functions
// ============================================================================

/**
 * Create a new problem report
 */
export async function createProblem(
  category: Problem['category'],
  description: string,
  location: Problem['location'],
  photos: string[],
  reporterId: string,
  reporterName: string
): Promise<Problem> {
  const problem = await databases.createDocument(
    DATABASE_ID,
    PROBLEMS_COLLECTION_ID,
    ID.unique(),
    {
      category,
      description,
      location: JSON.stringify(location),
      photos,
      status: 'Reported',
      priority: 'Medium',
      reporter_id: reporterId,
      reporter_name: reporterName,
      reported_date: new Date().toISOString(),
    }
  );

  return {
    ...problem,
    location: JSON.parse(problem.location),
  } as unknown as Problem;
}

/**
 * Get problems reported by a specific user
 */
export async function getUserProblems(
  userId: string,
  limit: number = 50,
  offset: number = 0
): Promise<Problem[]> {
  const response = await databases.listDocuments(
    DATABASE_ID,
    PROBLEMS_COLLECTION_ID,
    [
      Query.equal('reporter_id', userId),
      Query.orderDesc('reported_date'),
      Query.limit(limit),
      Query.offset(offset),
    ]
  );

  return response.documents.map((doc) => ({
    ...doc,
    location: JSON.parse(doc.location),
  })) as unknown as Problem[];
}

/**
 * Get all problems (admin view) with priority and date ordering
 */
export async function getAllProblems(
  limit: number = 50,
  offset: number = 0
): Promise<Problem[]> {
  const response = await databases.listDocuments(
    DATABASE_ID,
    PROBLEMS_COLLECTION_ID,
    [
      Query.orderDesc('priority'),
      Query.orderDesc('reported_date'),
      Query.limit(limit),
      Query.offset(offset),
    ]
  );

  return response.documents.map((doc) => ({
    ...doc,
    location: JSON.parse(doc.location),
  })) as unknown as Problem[];
}

/**
 * Update problem status and priority (admin only)
 */
export async function updateProblem(
  problemId: string,
  updates: Partial<Pick<Problem, 'status' | 'priority' | 'admin_notes' | 'resolved_date'>>
): Promise<Problem> {
  const problem = await databases.updateDocument(
    DATABASE_ID,
    PROBLEMS_COLLECTION_ID,
    problemId,
    updates
  );

  return {
    ...problem,
    location: JSON.parse(problem.location),
  } as unknown as Problem;
}

// ============================================================================
// Appointment Management Functions
// ============================================================================

/**
 * Create a new appointment
 */
export async function createAppointment(
  doctorId: string,
  doctorName: string,
  patientId: string,
  patientName: string,
  date: string,
  time: string,
  reason: string
): Promise<Appointment> {
  const appointment = await databases.createDocument(
    DATABASE_ID,
    APPOINTMENTS_COLLECTION_ID,
    ID.unique(),
    {
      doctor_id: doctorId,
      doctor_name: doctorName,
      patient_id: patientId,
      patient_name: patientName,
      date,
      time,
      reason,
      status: 'Pending',
    }
  );

  return appointment as unknown as Appointment;
}

/**
 * Get appointments for a specific patient
 */
export async function getUserAppointments(
  userId: string,
  limit: number = 50,
  offset: number = 0
): Promise<Appointment[]> {
  const response = await databases.listDocuments(
    DATABASE_ID,
    APPOINTMENTS_COLLECTION_ID,
    [
      Query.equal('patient_id', userId),
      Query.orderDesc('date'),
      Query.limit(limit),
      Query.offset(offset),
    ]
  );

  return response.documents as unknown as Appointment[];
}

/**
 * Get appointments for a specific doctor (to check availability)
 */
export async function getDoctorAppointments(
  doctorId: string,
  date: string
): Promise<Appointment[]> {
  const response = await databases.listDocuments(
    DATABASE_ID,
    APPOINTMENTS_COLLECTION_ID,
    [
      Query.equal('doctor_id', doctorId),
      Query.equal('date', date),
    ]
  );

  return response.documents as unknown as Appointment[];
}

/**
 * Update appointment status (admin only)
 */
export async function updateAppointment(
  appointmentId: string,
  status: Appointment['status']
): Promise<Appointment> {
  const appointment = await databases.updateDocument(
    DATABASE_ID,
    APPOINTMENTS_COLLECTION_ID,
    appointmentId,
    { status }
  );

  return appointment as unknown as Appointment;
}

// ============================================================================
// Heir Information Functions
// ============================================================================

/**
 * Get heirs by family ID with succession ordering
 */
export async function getHeirsByFamilyId(familyId: string): Promise<Heir[]> {
  const response = await databases.listDocuments(
    DATABASE_ID,
    HEIRS_COLLECTION_ID,
    [
      Query.equal('family_id', familyId),
      Query.orderAsc('succession_order'),
    ]
  );

  return response.documents as unknown as Heir[];
}

/**
 * Get heirs by NID
 */
export async function getHeirsByNID(nid: string): Promise<Heir[]> {
  const response = await databases.listDocuments(
    DATABASE_ID,
    HEIRS_COLLECTION_ID,
    [Query.equal('nid', nid)]
  );

  return response.documents as unknown as Heir[];
}

/**
 * Create a new heir record (admin only)
 */
export async function createHeir(
  data: Omit<Heir, '$id' | '$createdAt' | '$updatedAt'>
): Promise<Heir> {
  const heir = await databases.createDocument(
    DATABASE_ID,
    HEIRS_COLLECTION_ID,
    ID.unique(),
    data
  );

  return heir as unknown as Heir;
}

/**
 * Update an heir record (admin only)
 */
export async function updateHeir(
  heirId: string,
  updates: Partial<Omit<Heir, '$id' | '$createdAt' | '$updatedAt'>>
): Promise<Heir> {
  const heir = await databases.updateDocument(
    DATABASE_ID,
    HEIRS_COLLECTION_ID,
    heirId,
    updates
  );

  return heir as unknown as Heir;
}

/**
 * Delete an heir record (admin only)
 */
export async function deleteHeir(heirId: string): Promise<void> {
  await databases.deleteDocument(DATABASE_ID, HEIRS_COLLECTION_ID, heirId);
}

// ============================================================================
// Doctor Management Functions
// ============================================================================

/**
 * Get all doctors
 */
export async function getAllDoctors(): Promise<Doctor[]> {
  const response = await databases.listDocuments(
    DATABASE_ID,
    DOCTORS_COLLECTION_ID,
    []
  );

  return response.documents.map((doc) => ({
    ...doc,
    available_times: JSON.parse(doc.available_times),
  })) as unknown as Doctor[];
}

// ============================================================================
// Dashboard Statistics Function
// ============================================================================

interface DashboardStats {
  todayApplications: number;
  pendingApprovals: number;
  activeNotices: number;
  registeredUsers: number;
}

/**
 * Get dashboard statistics (admin only)
 */
export async function getDashboardStats(): Promise<DashboardStats> {
  const today = new Date().toISOString().split('T')[0];

  // Get today's applications count
  const todayApps = await databases.listDocuments(
    DATABASE_ID,
    APPLICATIONS_COLLECTION_ID,
    [Query.greaterThanEqual('submission_date', today), Query.limit(1)]
  );

  // Get pending approvals count
  const pendingApps = await databases.listDocuments(
    DATABASE_ID,
    APPLICATIONS_COLLECTION_ID,
    [Query.equal('status', 'Pending'), Query.limit(1)]
  );

  // Get active notices count
  const activeNotices = await databases.listDocuments(
    DATABASE_ID,
    NOTICES_COLLECTION_ID,
    [Query.equal('published', true), Query.limit(1)]
  );

  // Get registered users count
  const users = await databases.listDocuments(
    DATABASE_ID,
    USERS_COLLECTION_ID,
    [Query.limit(1)]
  );

  return {
    todayApplications: todayApps.total,
    pendingApprovals: pendingApps.total,
    activeNotices: activeNotices.total,
    registeredUsers: users.total,
  };
}
