import { PageRequestParams } from "./common";

export type AppointmentStatus = "UPCOMING" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";

export type AppointmentTabFilter = "ALL" | "UPCOMING" | "COMPLETED";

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

export interface AppointmentResponseDTO {
  appointmentId: string;
  appointmentCode: string | null;
  doctorName: string | null;
  specialty: string | null;
  doctorAvatar: string | null;
  departmentName: string | null;
  roomName: string | null;
  roomNumber: string | null;
  floor: string | null;
  queueNumber: string | number | null;
  status: "AVAILABLE" | "LOCKED" | "BOOKED" | "COMPLETED" | "CLOSED" | string;
  patientConfirmedAt: string | null;
  confirmedBy: string | null;
  reason: string | null;
  timeSlot: string | null;
  startTime: string | null;
  endTime: string | null;
  date: string | null;
}

export interface AppointmentDetailResponseDTO {
  appointmentId: string;
  appointmentCode: string | null;
  doctorName: string | null;
  doctorTitle: string | null;
  specialty: string | null;
  doctorAvatar: string | null;
  departmentName: string | null;
  roomName: string | null;
  roomNumber: string | null;
  floor: string | null;
  queueNumber: string | number | null;
  status: "AVAILABLE" | "LOCKED" | "BOOKED" | "COMPLETED" | "CLOSED" | string;
  patientConfirmedAt: string | null;
  confirmedBy: string | null;
  consultationFee: number | null;
  reason: string | null;
  timeSlot: string | null;
  startTime: string | null;
  endTime: string | null;
  date: string | null;
}

export interface TodayAppointmentSummaryDTO {
  latestAppointment: AppointmentResponseDTO | null;
  totalToday: number;
}

export type AppointmentPageRequest = PageRequestParams;

