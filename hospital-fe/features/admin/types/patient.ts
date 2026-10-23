export type PatientStatus = "Discharged" | "In Treatment" | "Admitted";

export type PatientType = "Inpatient" | "Outpatient";

export type Gender = "Male" | "Female";

export type MedicationStatus = "Completed" | "Active" | "Discontinued";

export type AppointmentStatus = "Completed" | "Scheduled" | "Cancelled";

export interface PatientListItem {
  id: string;
  name: string;
  avatar: string;
  gender: Gender;
  genderSymbol: string;
  age: number;
  condition: string;
  doctorName: string;
  department: string;
  patientType: PatientType;
  admissionDate: string | null;
  createdAt?: string | null;
  location: string | null;
  status: PatientStatus;
  userStatus?: string;
  email?: string;
  phone?: string;
}

export interface PatientPageRequest {
  page?: number;
  size?: number;
  search?: string;
  sortDirection?: "ASC" | "DESC";
  filter?: {
    status?: string;
    age?: string;
    gender?: string;
    [key: string]: string | undefined;
  };
}

export interface PatientResponseDTO {
  userId: string;
  fullName: string;
  email: string;
  phone: string;
  dateOfBirth: string | null;
  gender: "MALE" | "FEMALE" | "OTHER" | string;
  address: string | null;
  avatarUrl: string | null;
  createdAt: string | null;
  citizenId: string | null;
  bloodSugar?: number;
  weight?: number;
  temperature?: number;
  doctorName?: string | null;
  location?: string | null;
  status?: string | null;
}

export interface PageResponse<T> {
  data: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  isLast: boolean;
  totalRecords?: number;
}


export interface Medication {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  startDate: string;
  endDate: string;
  status: MedicationStatus;
}

export interface HealthReport {
  id: string;
  title: string;
  size: string;
}

export interface PatientAppointment {
  id: string;
  date: string;
  time: string;
  type: string;
  doctor: string;
  department: string;
  status: AppointmentStatus;
  note: string;
}

export interface BloodPressurePoint {
  month: string;
  bp: number;
  heartRate?: number;
}

export interface PatientDetail {
  id: string;
  name: string;
  avatar: string;
  phone: string;
  email: string;
  address: string;
  emergencyContact: string;
  age: number;
  gender: Gender;
  dob: string;
  bloodType: string;
  occupation: string;
  status: string;
  insurance: string;

  memberCard: {
    tier: string;
    cardNumber: string;
    expiryDate: string;
  };

  vitals: {
    bloodSugar: string;
    bodyWeight: string;
    temperature: string;
  };

  bloodPressureData: BloodPressurePoint[];

  conditions: Array<{
    name: string;
    note: string;
  }>;

  allergies: string[];

  medications: Medication[];

  healthReports: HealthReport[];

  doctorNote: {
    doctorName: string;
    date: string;
    content: string;
  };

  appointments: PatientAppointment[];
}
