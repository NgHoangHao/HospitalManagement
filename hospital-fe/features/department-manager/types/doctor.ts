// Doctor view-model + API contract types owned by the department-manager feature.
// Kept local (instead of importing from features/admin) so the feature stays self-contained.

export type DoctorAvailabilityStatus = "Available" | "Unavailable";

export interface DoctorListItem {
  id: string;
  name: string;
  avatar: string;
  department: string;
  status: DoctorAvailabilityStatus;
  userStatus?: UserStatus;
  workingDays: string;
  workingHours: string;
  specialty: string;
  experienceYears: number;
  monthlyTargetHours?: number;
}

export interface DoctorScheduleItem {
  id: string;
  patientName: string;
  avatarInitial: string;
  avatarColor?: string;
  type: string;
  time: string;
}

export interface DoctorAssignedPatient {
  id: string;
  name: string;
  patientId: string;
  avatarInitial: string;
  checkInDate: string;
  condition: string;
  treatment: string;
}

export interface DoctorFeedbackItem {
  id: string;
  patientName: string;
  avatarInitial: string;
  rating: number;
  date: string;
  comment: string;
}

export interface DoctorDetail {
  id: string;
  doctorId?: string;
  name: string;
  fullName?: string;
  avatar: string;
  department: string;
  departmentName?: string;
  departmentId?: string | null;
  specialty: string;
  licenseNumber?: string | null;
  experienceYears: number;
  monthlyTargetHours?: number;
  status: DoctorAvailabilityStatus;
  userStatus?: UserStatus;
  gender?: string | null;
  rawGender?: DoctorGender | null;
  bio: string;
  roomNumber: string;
  phone: string;
  email: string;
  dateOfBirth?: string | null;
  dob: string;
  emergencyContact: string;
  address: string;
  performance: {
    satisfactionRate: number;
    changeRate: string;
    satisfiedPatientsCount: number;
  };
  stats: {
    totalAppointments: number;
    appointmentsChange: string;
    totalPatients: number;
    patientsChange: string;
  };
  todaySchedule: DoctorScheduleItem[];
  patientOverviewChart: Array<{
    day: string;
    inpatient: number;
    outpatient: number;
  }>;
  assignedPatients: DoctorAssignedPatient[];
  feedback: DoctorFeedbackItem[];
}

// â”€â”€ Backend API types â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export type UserStatus = "ACTIVE" | "INACTIVE" | "DELETED" | "FORGOT_PASS";

/** Mirrors DoctorResponse.java from HospitalBE. Nullable fields reflect DB constraints. */
export interface DoctorResponse {
  doctorId: string;
  fullName: string | null;         // User.fullName â€” no nullable=false constraint
  email: string;                   // User.email    â€” nullable=false
  phone: string | null;
  dateOfBirth: string | null;
  gender: string | null;
  address: string | null;
  avatar: string | null;           // User.avatar   â€” no nullable=false constraint
  status: UserStatus;              // User.status   â€” nullable=false
  specialty: string | null;        // Doctor.specialty â€” no nullable=false constraint
  licenseNumber: string | null;
  experienceYears: number;         // Doctor.experienceYears â€” nullable=false
  monthlyTargetHours: number;      // Doctor.monthlyTargetHours â€” nullable=false
  departmentId: string | null;     // nullable FK
  departmentName: string | null;   // nullable FK via join
}

export type DoctorGender = "MALE" | "FEMALE" | "OTHER";

/** Form input structure for creating a doctor (mirrors DoctorCreateRequest.java) */
export interface DoctorCreateInput {
  fullName: string;
  email: string;
  phone: string;
  dateOfBirth: string; // YYYY-MM-DD or ISO string
  gender: DoctorGender;
  address: string;
  specialty: string;
  licenseNumber: string;
  experienceYears: number;
  monthlyTargetHours: number;
  departmentId: string; // UUID
  avatar: File; // MultipartFile
}

/** Form input structure for updating a doctor (mirrors DoctorUpdateRequest.java) */
export interface DoctorUpdateInput {
  fullName: string;
  phone: string;
  dateOfBirth: string; // YYYY-MM-DD or ISO string
  gender: DoctorGender;
  address: string;
  specialty: string;
  licenseNumber: string;
  experienceYears: number;
  monthlyTargetHours: number;
  departmentId: string; // UUID
  avatar?: File | null; // Optional: only sent if user selects a new image file
}

