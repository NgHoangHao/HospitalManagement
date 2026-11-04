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

