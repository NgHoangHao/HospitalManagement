import { api } from "@/lib/axios";
import { ApiResponse } from "@/components/types/ApiResponse";
import { QueuePatient } from "../types";

export type QueueStatus = "AVAILABLE" | "LOCKED" | "BOOKED" | "COMPLETED" | "CLOSED";

export interface DoctorQueueItem {
  appointmentId: string;
  queueNumber: number | null;
  startTime: string | null;
  endTime: string | null;
  status: QueueStatus;
  reason: string | null;
  /** Server triage bucket: EMERGENCY, PRIORITY, SCHEDULED or WALK_IN. */
  priority?: string | null;
  patientId: string | null;
  patientName: string | null;
  patientPhone: string | null;
  patientGender: string | null;
  patientDateOfBirth: string | null;
  roomId: string | null;
  roomName: string | null;
  departmentName: string | null;
  medicalRecordId: string | null;
  recordCode: string | null;
}

function extractApiError(error: unknown, fallback: string): string {
  if (typeof error === "object" && error !== null && "response" in error) {
    const response = (error as { response?: { data?: { message?: string } } }).response;
    if (response?.data?.message) {
      return response.data.message;
    }
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}

/**
 * Converts the server triage bucket into the UI priority label.
 */
export function toQueuePriority(priority: string | null | undefined): QueuePatient["priority"] {
  switch ((priority ?? "").toUpperCase()) {
    case "EMERGENCY":
      return "emergency";
    case "PRIORITY":
      return "priority";
    case "WALK_IN":
      return "walk_in";
    default:
      return "scheduled";
  }
}

/**
 * Converts an API queue item into the shape the queue / consultation screens render.
 * The ticket id is the appointment id so medical records always link to an appointment.
 */
export function toQueuePatient(item: DoctorQueueItem): QueuePatient {
  const start = item.startTime ? new Date(item.startTime) : null;
  const checkInTime =
    start && !Number.isNaN(start.getTime())
      ? start.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      : "--:--";

  const age = item.patientDateOfBirth
    ? Math.max(
        0,
        Math.floor(
          (Date.now() - new Date(item.patientDateOfBirth).getTime()) /
            (365.25 * 24 * 60 * 60 * 1000)
        )
      )
    : 0;

  const gender: QueuePatient["patientGender"] =
    item.patientGender === "MALE" ? "Male" : item.patientGender === "FEMALE" ? "Female" : "Other";

  // A ticket is finished only when the appointment itself is COMPLETED or CLOSED.
  // When a DRAFT medical record already exists while the appointment is still BOOKED
  // (e.g. waiting for ordered services), keep it active as "in_consultation" so the
  // doctor can reopen the consultation desk and finalize it.
  const isFinished = item.status === "COMPLETED" || item.status === "CLOSED";
  const status: QueuePatient["status"] = isFinished
    ? "completed"
    : item.medicalRecordId
      ? "in_consultation"
      : "waiting";

  return {
    ticketId: item.appointmentId,
    ticketNumber: item.queueNumber != null ? `#${item.queueNumber}` : "N/A",
    patientId: item.patientId ?? "",
    patientName: item.patientName ?? "Unknown patient",
    patientAge: age,
    patientGender: gender,
    patientPhone: item.patientPhone ?? "",
    priority: toQueuePriority(item.priority),
    status,
    checkInTime,
    appointmentTime: checkInTime,
    chiefComplaint: item.reason ?? "",
    allergies: [],
    preExistingConditions: [],
    medicalRecordId: item.medicalRecordId,
    recordCode: item.recordCode,
  };
}

/**
 * The doctor's own queue for a day. Every ticket is an appointment, so the appointment id
 * used to create a medical record always comes from the server.
 */
export const doctorQueueService = {
  async getMyQueue(date?: string, status?: string): Promise<DoctorQueueItem[]> {
    const params: Record<string, string> = {};
    if (date) params.date = date;
    if (status) params.status = status;
    try {
      const res = await api.get<ApiResponse<DoctorQueueItem[]>>("/doctors/queue", { params });
      return res.data.data ?? [];
    } catch (error) {
      throw new Error(extractApiError(error, "Failed to load the queue"));
    }
  },

  /** Queue already mapped to the UI shape, ordered by printed queue number. */
  async getMyQueueForUi(date?: string): Promise<QueuePatient[]> {
    const items = await this.getMyQueue(date);
    return items.map(toQueuePatient);
  },

  /**
   * Marks the visit as finished so the appointment status matches the medical record.
   * Idempotent on the server: an already completed appointment is returned unchanged.
   */
  async completeAppointment(appointmentId: string): Promise<DoctorQueueItem> {
    try {
      const res = await api.post<ApiResponse<DoctorQueueItem>>(
        `/doctors/queue/${appointmentId}/complete`
      );
      return res.data.data;
    } catch (error) {
      throw new Error(extractApiError(error, "Failed to complete the visit"));
    }
  },
};
