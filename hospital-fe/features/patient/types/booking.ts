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

export interface BookingFormState {
  departmentId: string;
  serviceId: string;
  doctorId: string;
  date: string;
  timeSlot: string;
  roomNumber: string;
  symptoms: string;
}

export interface BookingDepartment {
  departmentId: string;
  departmentName: string;
  description?: string;
  status?: string;
  imageUrl: string | null;
}

export interface BookingSlot {
  startTime: string; // ISO local datetime
  endTime: string;
}

/** key: yyyy-MM-dd */
export type SlotsByDate = Record<string, BookingSlot[]>;

export interface BookingDoctor {
  doctorId: string;
  fullName: string;
  avatar: string | null;
  specialty: string | null;
  experienceYears: number | null;
  departmentId: string;
  departmentName: string;
  slotId: string;
  slotStatus?: string;
}

export interface AppointmentInfo {
  doctorName: string;
  departmentName: string;
  roomName: string | null;
  queueNumber: string | number | null;
  startTime: string; // HH:mm
  endTime: string;
  date: string; // yyyy-MM-dd
}

export interface BookSlotResult {
  slotId: string;
  status: string;
  queueNumber: number | null;
  lockExpiresAt: number;
  remainingSeconds: number;
  message?: string;
  qrCodeUrl: string | null;
  transferContent: string | null;
  amount: number | null;
}

