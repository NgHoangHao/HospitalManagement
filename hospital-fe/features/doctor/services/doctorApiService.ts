import { api } from "@/lib/axios";
import { ApiResponse } from "@/components/types/ApiResponse";
import { DoctorProfile, DoctorScheduleResponse, DoctorStatus } from "../types";
import {
  DoctorQueueItem,
  toQueuePatient,
} from "./doctorQueueService";

/**
 * Raw payload of GET /user/getme for a DOCTOR account.
 * Mirrors com.example.HospitalBE.user.dto.response.GetMeResponse.DoctorResponse.
 */
export interface DoctorMeResponse {
  userId: string;
  fullName: string;
  email: string;
  phone: string;
  dateOfBirth: string | null;
  gender: string | null;
  address: string | null;
  avatar: string | null;
  specialty: string | null;
  licenseNumber: string | null;
  experienceYears: number | null;
  monthlyTargetHours: number | null;
  roles: string[];
}

/** Server availability enum (DoctorStatus API) mapped to the UI labels. */
const STATUS_TO_UI: Record<string, DoctorStatus> = {
  AVAILABLE: "on_duty",
  BUSY: "on_break",
  OFFLINE: "off_duty",
};

/** UI label mapped back to the server enum. */
const STATUS_TO_API: Record<DoctorStatus, string> = {
  on_duty: "AVAILABLE",
  on_break: "BUSY",
  off_duty: "OFFLINE",
};

export function mapMeToProfile(me: DoctorMeResponse): DoctorProfile {
  return {
    id: me.userId,
    name: me.fullName,
    title: "",
    specialty: me.specialty ?? "",
    department: "",
    room: "",
    avatarUrl: me.avatar ?? "",
    licenseNumber: me.licenseNumber ?? "",
    status: "on_duty",
    phone: me.phone ?? "",
    email: me.email ?? "",
    experienceYears: me.experienceYears ?? 0,
    consultationFee: 0,
  };
}

/**
 * Extracts today's assigned room label and department name from the doctor's schedule.
 */
export function resolveDoctorLocation(schedules: DoctorScheduleResponse[]): {
  room: string;
  department: string;
} {
  const active = schedules.filter((s) => s.status !== "CANCELLED");
  const prioritized =
    active.find((s) => s.assignmentType === "ROOM_ASSIGNED" && (s.roomName || s.roomNumber)) ??
    active.find((s) => s.roomName || s.roomNumber || s.departmentName) ??
    schedules[0];

  if (!prioritized) {
    return { room: "", department: "" };
  }

  const room =
    prioritized.roomName && prioritized.roomNumber
      ? `${prioritized.roomName} (${prioritized.roomNumber})`
      : prioritized.roomName || prioritized.roomNumber || "";

  return {
    room,
    department: prioritized.departmentName ?? "",
  };
}

export function serverStatusToUi(status: string | null | undefined): DoctorStatus {
  if (!status) return "on_duty";
  return STATUS_TO_UI[status.toUpperCase()] ?? "on_duty";
}

export function uiStatusToServer(status: DoctorStatus): string {
  return STATUS_TO_API[status] ?? "AVAILABLE";
}

/** A patient treated by the logged-in doctor (GET /doctors/me/patients). */
export interface DoctorPatientSummary {
  patientId: string;
  fullName: string | null;
  phone: string | null;
  email: string | null;
  gender: string | null;
  dateOfBirth: string | null;
  bloodType: string | null;
  lastVisitAt: string | null;
  totalVisits: number;
  completedVisits: number;
  lastReason: string | null;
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
 * Everything the doctor workspace reads from the server.
 * Replaces the old localStorage-backed doctorService.
 */
export const doctorApiService = {
  async getMe(): Promise<DoctorMeResponse> {
    try {
      const res = await api.get<ApiResponse<DoctorMeResponse>>("/user/getme");
      return res.data.data;
    } catch (error) {
      throw new Error(extractApiError(error, "Failed to load your profile"));
    }
  },

  async updateProfile(formData: FormData): Promise<DoctorMeResponse> {
    try {
      const res = await api.put<ApiResponse<DoctorMeResponse>>("/user/profile", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return res.data.data;
    } catch (error) {
      throw new Error(extractApiError(error, "Failed to update your profile"));
    }
  },

  async getStatus(): Promise<DoctorStatus> {
    try {
      const res = await api.get<ApiResponse<string>>("/doctors/me/status");
      return serverStatusToUi(res.data.data);
    } catch (error) {
      throw new Error(extractApiError(error, "Failed to load your status"));
    }
  },

  async updateStatus(status: DoctorStatus): Promise<DoctorStatus> {
    try {
      const res = await api.patch<ApiResponse<string>>("/doctors/me/status", null, {
        params: { status: uiStatusToServer(status) },
      });
      return serverStatusToUi(res.data.data);
    } catch (error) {
      throw new Error(extractApiError(error, "Failed to update your status"));
    }
  },

  /** Visits (appointments) of the doctor, newest first. */
  async getVisits(params?: { from?: string; to?: string; status?: string }): Promise<DoctorQueueItem[]> {
    try {
      const res = await api.get<ApiResponse<DoctorQueueItem[]>>("/doctors/me/visits", { params });
      return res.data.data ?? [];
    } catch (error) {
      throw new Error(extractApiError(error, "Failed to load your appointments"));
    }
  },

  /** Visits mapped to the queue ticket shape the doctor UI renders. */
  async getVisitsForUi(params?: { from?: string; to?: string; status?: string }) {
    const items = await this.getVisits(params);
    return items.map(toQueuePatient);
  },

  async getPatients(search?: string): Promise<DoctorPatientSummary[]> {
    try {
      const res = await api.get<ApiResponse<DoctorPatientSummary[]>>("/doctors/me/patients", {
        params: search ? { search } : undefined,
      });
      return res.data.data ?? [];
    } catch (error) {
      throw new Error(extractApiError(error, "Failed to load your patients"));
    }
  },
};
