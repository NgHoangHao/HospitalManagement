import {
  Appointment,
  AppointmentStat,
  AppointmentStatus,
  AppointmentTrendsData,
} from "@/features/admin/types/appointment";
import { Department } from "@/features/admin/types/department";
import { api } from "@/lib/axios";
import { ApiResponse } from "@/components/types/ApiResponse";

/** Mirrors com.example.HospitalBE.appointment.dto.response.AppointmentResponse */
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
  queueNumber: string | null;
  status: "AVAILABLE" | "LOCKED" | "BOOKED" | "COMPLETED" | "CLOSED" | "CANCELLED";
  reason: string | null;
  timeSlot: string | null;
  startTime: string | null;
  endTime: string | null;
  date: string | null;
}

interface AppointmentPageResponse {
  data: AppointmentResponseDTO[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  isLast: boolean;
  totalRecords?: number;
}

function toUiStatus(status: AppointmentResponseDTO["status"]): AppointmentStatus {
  switch (status) {
    case "COMPLETED":
    case "CLOSED":
      return "Completed";
    case "LOCKED":
      return "Ongoing";
    case "CANCELLED":
      return "Canceled";
    case "BOOKED":
    case "AVAILABLE":
    default:
      return "Scheduled";
  }
}

function initialsOf(name: string): string {
  const parts = name.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "AP";
  return parts
    .slice(0, 2)
    .map((p) => p.charAt(0).toUpperCase())
    .join("");
}

function formatTimeRange(dto: AppointmentResponseDTO): string {
  if (dto.timeSlot) return dto.timeSlot;
  if (!dto.startTime) return "—";
  const start = new Date(dto.startTime);
  if (Number.isNaN(start.getTime())) return "—";
  return start.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
}

function toAppointment(dto: AppointmentResponseDTO): Appointment {
  const code = dto.appointmentCode || dto.appointmentId.slice(0, 8).toUpperCase();
  const roomParts = [dto.roomName, dto.roomNumber ? `#${dto.roomNumber}` : null].filter(Boolean);
  const roomLabel = roomParts.length > 0 ? roomParts.join(" · ") : "Unassigned";
  const dateStr =
    dto.date ??
    (dto.startTime && !Number.isNaN(new Date(dto.startTime).getTime())
      ? new Date(dto.startTime).toISOString().slice(0, 10)
      : "");

  return {
    id: dto.appointmentId,
    appointmentCode: code,
    patientName: code,
    initials: dto.queueNumber ? `#${dto.queueNumber}` : initialsOf(dto.doctorName ?? "AP"),
    phone: roomLabel,
    doctor: dto.doctorName ?? "Unassigned doctor",
    specialty: dto.departmentName || dto.specialty || "General",
    departmentName: dto.departmentName ?? undefined,
    roomLabel,
    queueNumber: dto.queueNumber ?? undefined,
    type: "Consultation",
    notes: dto.reason ?? "—",
    date: dateStr,
    time: formatTimeRange(dto),
    status: toUiStatus(dto.status),
  };
}

export function buildAppointmentStats(rows: Appointment[]): AppointmentStat[] {
  const total = rows.length;
  const completed = rows.filter((r) => r.status === "Completed").length;
  const scheduled = rows.filter((r) => r.status === "Scheduled").length;
  const ongoingOrCanceled = rows.filter(
    (r) => r.status === "Ongoing" || r.status === "Canceled"
  ).length;

  return [
    {
      title: "Total Appointments",
      value: total,
      change: "",
      description: "Matching current filter",
      trend: "positive",
      iconName: "calendar",
    },
    {
      title: "Completed / Closed",
      value: completed,
      change: "",
      description: "Visits finished",
      trend: "positive",
      iconName: "check-circle",
    },
    {
      title: "Scheduled",
      value: scheduled,
      change: "",
      description: "Booked and upcoming",
      trend: "positive",
      iconName: "clock",
    },
    {
      title: "Ongoing / Locked",
      value: ongoingOrCanceled,
      change: "",
      description: "In progress or held",
      trend: ongoingOrCanceled > 0 ? "negative" : "positive",
      iconName: "x-circle",
    },
  ];
}

export function buildAppointmentTrends(rows: Appointment[]): AppointmentTrendsData[] {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const byDay = new Map<string, number>(days.map((d) => [d, 0]));

  for (const row of rows) {
    if (!row.date) continue;
    const day = new Date(`${row.date}T00:00:00`);
    if (Number.isNaN(day.getTime())) continue;
    const idx = (day.getDay() + 6) % 7; // Monday = 0
    const key = days[idx];
    byDay.set(key, (byDay.get(key) ?? 0) + 1);
  }
  return days.map((day) => ({ day, appointments: byDay.get(day) ?? 0 }));
}

export const appointmentService = {
  async getDepartments(): Promise<Department[]> {
    const res = await api.get<ApiResponse<Department[]>>("/departments/get-all");
    return res.data.data ?? [];
  },

  /**
   * Fetches paginated appointments via POST /api/v1/appointments/page.
   * Accessible to ADMIN without the DEPARTMENT_MANAGER role restriction.
   */
  async getAppointmentsPage(
    page = 1,
    size = 100,
    search?: string,
    status?: string
  ): Promise<{ items: Appointment[]; totalElements: number; totalRecords: number }> {
    const payload: Record<string, unknown> = {
      page,
      size,
      sortDirection: "DESC",
    };
    if (search?.trim()) payload.search = search.trim();
    if (status && status !== "ALL") payload.filter = { status };

    const res = await api.post<ApiResponse<AppointmentPageResponse>>(
      "/appointments/page",
      payload
    );
    const pageData = res.data.data;
    const rows = (pageData?.data ?? []).map(toAppointment);

    return {
      items: rows,
      totalElements: pageData?.totalElements ?? rows.length,
      totalRecords: pageData?.totalRecords ?? pageData?.totalElements ?? rows.length,
    };
  },
};
