// Patient queue types owned by the department-manager feature.
// Mirrors com.example.HospitalBE.appointment.dto.response.DepartmentAppointmentResponse
//
// A patient appears here only after a successful booking: the appointment carries the
// department, so the department manages exactly the patients booked into its rooms.

import type { ScheduleStatus } from "./schedule";

export interface DepartmentPatientQueueItem {
  appointmentId: string;
  patientId: string;
  patientName: string | null;
  patientPhone: string | null;
  patientGender: "MALE" | "FEMALE" | "OTHER" | null;
  patientDateOfBirth: string | null;
  scheduleId: string;
  doctorId: string;
  doctorName: string | null;
  departmentId: string;
  departmentName: string;
  roomId: string | null;
  roomNumber: string | null;
  startTime: string;
  endTime: string;
  /** Appointment status as stored by the backend. */
  status: "AVAILABLE" | "LOCKED" | "BOOKED" | "COMPLETED";
  queueNumber: number | null;
  reason: string | null;
  createdAt: string;
}

/** One page of department appointments, mirroring the backend PageResponse. */
export interface DepartmentPatientPage {
  data: DepartmentPatientQueueItem[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  isLast: boolean;
  totalRecords?: number;
}

export type { ScheduleStatus };
