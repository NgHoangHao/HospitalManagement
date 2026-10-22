// Patient view-model types owned by the department-manager feature.
// Kept local (instead of importing from features/admin) so the feature stays self-contained.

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
  location: string | null;
  status: PatientStatus;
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
