export type DoctorAvailabilityStatus = "Available" | "Unavailable";

export interface DoctorListItem {
  id: string;
  name: string;
  avatar: string;
  department: string;
  status: DoctorAvailabilityStatus;
  workingDays: string;
  workingHours: string;
  specialty: string;
  experienceYears: number;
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
  name: string;
  avatar: string;
  department: string;
  specialty: string;
  experienceYears: number;
  status: DoctorAvailabilityStatus;
  bio: string;
  roomNumber: string;
  phone: string;
  email: string;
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
