export type DoctorStatus = 'on_duty' | 'on_break' | 'off_duty';

export type QueuePriority = 'emergency' | 'priority' | 'scheduled' | 'walk_in';

export type TicketStatus = 'waiting' | 'in_consultation' | 'pending_lab' | 'completed' | 'absent';

export type AppointmentStatus = 'confirmed' | 'arrived' | 'in_consultation' | 'completed' | 'cancelled';

export interface DoctorProfile {
  id: string;
  name: string;
  title: string; // e.g. "MD, PhD, FACC"
  specialty: string;
  department: string;
  room: string;
  avatarUrl: string;
  licenseNumber: string;
  status: DoctorStatus;
  phone: string;
  email: string;
  experienceYears: number;
  consultationFee: number;
}

export interface PatientAllergy {
  id: string;
  allergen: string;
  reaction: string;
  severity: 'mild' | 'moderate' | 'severe';
}

export interface QueuePatient {
  ticketId: string;
  ticketNumber: string; // e.g., "A-042"
  patientId: string;
  patientName: string;
  patientAge: number;
  patientGender: 'Male' | 'Female' | 'Other';
  patientPhone: string;
  bloodType?: string;
  avatarUrl?: string;
  priority: QueuePriority;
  status: TicketStatus;
  checkInTime: string;
  appointmentTime?: string;
  chiefComplaint: string;
  allergies: PatientAllergy[];
  preExistingConditions: string[];
  /** Medical record already created for this appointment (server queue only). */
  medicalRecordId?: string | null;
  recordCode?: string | null;
}

export interface PatientVitals {
  systolicBp: number; // mmHg
  diastolicBp: number; // mmHg
  heartRate: number; // bpm
  temperature: number; // °C
  respiratoryRate: number; // breaths/min
  spO2: number; // %
  heightCm: number;
  weightKg: number;
  bmi: number;
  recordedAt: string;
}

export interface ICD10Code {
  code: string;
  description: string;
  category: string;
}

export interface MedicineItem {
  id: string;
  name: string;
  genericName: string;
  dosageForm: string; // e.g., "Tablet", "Capsule", "Syrup"
  strength: string; // e.g., "500mg", "10mg"
  standardUnit: string; // e.g., "tablets", "bottles"
  allergyTags: string[]; // e.g. ["Penicillin", "Amoxicillin", "Beta-lactam"]
  defaultInstruction: string;
}

export interface PrescribedMedicine {
  id: string;
  medicineId: string;
  name: string;
  dosage: string; // e.g., "500mg"
  frequency: string; // e.g., "2 times daily (Morning, Evening)"
  timing: 'before_meals' | 'after_meals' | 'with_meals' | 'as_needed';
  durationDays: number;
  quantity: number;
  unit: string;
  notes?: string;
}

export interface LabTestItem {
  id: string;
  code: string;
  name: string;
  category: 'Hematology' | 'Biochemistry' | 'Radiology' | 'Immunology' | 'Microbiology';
  price: number;
  turnaroundTime: string;
  status?: 'ordered' | 'sample_collected' | 'processing' | 'ready';
  resultSummary?: string;
}

export interface ConsultationSession {
  sessionId: string;
  ticketId: string;
  patientId: string;
  patientName: string;
  doctorName: string;
  roomNumber: string;
  startedAt: string;
  completedAt?: string;
  vitals: PatientVitals;
  chiefComplaint: string;
  symptomsHistory: string;
  physicalExamination: string;
  primaryDiagnosis: ICD10Code | null;
  secondaryDiagnoses: ICD10Code[];
  labOrders: LabTestItem[];
  prescriptions: PrescribedMedicine[];
  doctorNotes: string;
  followUpDate?: string;
  status: 'in_progress' | 'completed' | 'cancelled';
}

export interface DoctorAppointment {
  id: string;
  patientId: string;
  patientName: string;
  patientPhone: string;
  patientAge: number;
  patientGender: 'Male' | 'Female' | 'Other';
  date: string;
  timeSlot: string;
  type: 'Initial Visit' | 'Follow-up' | 'Lab Review' | 'Urgent';
  reason: string;
  status: AppointmentStatus;
  notes?: string;
}

export interface DoctorChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: 'doctor' | 'patient';
  receiverId: string;
  timestamp: string;
  text: string;
  attachment?: {
    type: 'prescription' | 'lab_report' | 'image';
    title: string;
    url?: string;
  };
}

export type AssignmentType = 'ROOM_ASSIGNED' | 'HOSPITAL_DUTY';

export type AssignmentStatus = 'GENERATED' | 'MANUAL' | 'PUBLISHED' | 'CANCELLED';

export interface DoctorScheduleResponse {
  scheduleId: string;
  workDate: string; // ISO format: "YYYY-MM-DD"
  shiftId: string;
  shiftCode: string;
  shiftName: string;
  shiftStartTime: string; // "HH:mm:ss" or "HH:mm"
  shiftEndTime: string;   // "HH:mm:ss" or "HH:mm"
  departmentId?: string;
  departmentName?: string;
  roomId?: string;
  roomNumber?: string;
  roomName?: string;
  assignmentType: AssignmentType;
  workingMinutes?: number;
  overtime?: boolean;
  status: AssignmentStatus;
}
