export interface Department {
  id: string;
  name: string;
  code: string;
  description: string;
  iconName: string;
  floor: string;
  activeDoctorsCount: number;
}

export interface Doctor {
  id: string;
  name: string;
  title: string; // Ths.BS, BSCKII, GS.TS
  departmentId: string;
  departmentName: string;
  avatar: string;
  experienceYears: number;
  rating: number;
  reviewCount: number;
  roomNumber: string;
  consultationFee: number;
  bio: string;
  availableDays: string[];
}

export interface MedicalService {
  id: string;
  name: string;
  code: string;
  departmentId: string;
  price: number;
  durationMinutes: number;
  description: string;
  isPopular?: boolean;
}

export interface TimeSlot {
  id: string;
  time: string; // e.g. "08:00 - 08:30"
  period: "MORNING" | "AFTERNOON";
  isAvailable: boolean;
}

export type AppointmentStatus = "UPCOMING" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";

export interface Appointment {
  id: string;
  code: string; // e.g. "APT-20260913-01"
  patientId: string;
  patientName: string;
  patientPhone: string;
  doctorId: string;
  doctorName: string;
  doctorTitle: string;
  doctorAvatar: string;
  departmentId: string;
  departmentName: string;
  serviceId: string;
  serviceName: string;
  date: string; // YYYY-MM-DD
  timeSlot: string;
  roomNumber: string;
  floor: string;
  consultationFee: number;
  status: AppointmentStatus;
  initialInvoiceId?: string;
  initialPaymentStatus: "PENDING" | "PAID";
  queueTicketNumber?: string;
  notes?: string;
  createdAt: string;
}

export interface BookingFormState {
  departmentId: string;
  serviceId: string;
  doctorId: string;
  date: string;
  timeSlot: string;
  roomNumber: string;
  symptoms: string;
}

export interface QueueTicket {
  ticketNumber: string; // e.g. "A-12"
  appointmentId: string;
  patientName: string;
  doctorName: string;
  departmentName: string;
  roomNumber: string;
  floor: string;
  currentServing: string; // e.g. "A-09"
  patientsAhead: number;
  estimatedWaitMinutes: number;
  status: "WAITING" | "CALLING" | "IN_CONSULTATION" | "COMPLETED";
  issuedAt: string;
}

export interface InvoiceItem {
  id: string;
  name: string;
  category: "CONSULTATION" | "LAB_TEST" | "MEDICINE" | "TREATMENT";
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export type InvoiceType = "INITIAL" | "FINAL";
export type InvoiceStatus = "PENDING" | "PAID" | "CANCELLED";

export interface Invoice {
  id: string;
  code: string; // e.g. "INV-INIT-2026-001"
  appointmentId: string;
  patientId: string;
  patientName: string;
  type: InvoiceType;
  title: string;
  totalAmount: number;
  status: InvoiceStatus;
  createdAt: string;
  paidAt?: string;
  paymentMethod?: string;
  items: InvoiceItem[];
  qrCodeUrl?: string;
  doctorName?: string;
  departmentName?: string;
}

export interface VitalSigns {
  bloodPressure: string; // e.g. "120/80 mmHg"
  heartRate: number; // bpm
  temperature: number; // Celsius
  spo2: number; // %
  weight: number; // kg
  height: number; // cm
  bmi: number;
}

export interface PrescriptionMedicine {
  id: string;
  name: string;
  dosage: string; // "500mg"
  usage: string; // "1 viên x 2 lần/ngày (sau khi ăn sáng, tối)"
  quantity: number;
  unit: string; // "viên", "hộp", "gói"
  note?: string;
}

export interface LabResult {
  id: string;
  testName: string;
  category: string;
  resultValue: string;
  normalRange: string;
  unit: string;
  status: "NORMAL" | "HIGH" | "LOW";
  imageUrl?: string;
  completedAt: string;
}

export interface MedicalRecord {
  id: string;
  appointmentId: string;
  code: string; // e.g. "MR-2026-0042"
  visitDate: string;
  doctorName: string;
  doctorTitle: string;
  departmentName: string;
  diagnosis: string;
  symptoms: string;
  doctorAdvice: string;
  vitals: VitalSigns;
  prescription?: {
    id: string;
    medicines: PrescriptionMedicine[];
    daysCount: number;
    advice: string;
  };
  labResults?: LabResult[];
  followUpDate?: string;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderRole: "PATIENT" | "DOCTOR";
  text: string;
  timestamp: string;
  isRead: boolean;
  attachmentUrl?: string;
}

export interface ChatConversation {
  id: string;
  doctorId: string;
  doctorName: string;
  doctorAvatar: string;
  departmentName: string;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  status: "ACTIVE" | "CLOSED";
}

export interface NotificationItem {
  id: string;
  type: "APPOINTMENT" | "QUEUE" | "BILLING" | "RECORD";
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  linkUrl?: string;
}

export interface PatientProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  avatar: string;
  dateOfBirth: string;
  gender: "Male" | "Female" | "Other" | "Nam" | "Nữ" | "Khác";
  identityCardNumber: string; // National/Citizen ID
  healthInsuranceNumber: string; // Số thẻ BHYT
  address: string;
  bloodGroup: string;
  allergies: string[];
  chronicDiseases: string[];
  emergencyContact: {
    name: string;
    relationship: string;
    phone: string;
  };
}
