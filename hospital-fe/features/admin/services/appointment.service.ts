import { Appointment, AppointmentStat, AppointmentStatus, AppointmentTrendsData } from "@/features/admin/types/appointment";
import { Department } from "@/features/admin/types/department";
import { api } from "@/lib/axios";
import { ApiResponse } from "@/components/types/ApiResponse";

/** Mirrors com.example.HospitalBE.appointment.dto.response.DepartmentAppointmentResponse. */
interface DepartmentAppointmentDTO {
  appointmentId: string;
  patientId: string | null;
  patientName: string | null;
  patientPhone: string | null;
  patientGender: string | null;
  patientDateOfBirth: string | null;
  scheduleId: string | null;
  doctorId: string | null;
  doctorName: string | null;
  departmentId: string | null;
  departmentName: string | null;
  roomId: string | null;
  roomNumber: string | null;
  startTime: string | null;
  endTime: string | null;
  status: "AVAILABLE" | "LOCKED" | "BOOKED" | "COMPLETED" | "CANCELLED";
  queueNumber: number | null;
  reason: string | null;
  createdAt: string | null;
}

function toUiStatus(status: DepartmentAppointmentDTO["status"]): AppointmentStatus {
  switch (status) {
    case "COMPLETED":
      return "Completed";
    case "CANCELLED":
      return "Canceled";
    case "BOOKED":
      return "Scheduled";
    default:
      return "Scheduled";
  }
}

function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function toAppointment(dto: DepartmentAppointmentDTO): Appointment {
  const start = dto.startTime ? new Date(dto.startTime) : null;
  const valid = start !== null && !Number.isNaN(start.getTime());
  const patientName = dto.patientName ?? "Unknown patient";

  return {
    id: dto.appointmentId,
    patientName,
    initials: initialsOf(patientName),
    phone: dto.patientPhone ?? "",
    doctor: dto.doctorName ?? "",
    specialty: dto.departmentName ?? "",
    type: "Consultation",
    notes: dto.reason ?? "",
    date: valid ? start.toISOString().slice(0, 10) : "",
    time: valid
      ? start.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      : "",
    status: toUiStatus(dto.status),
  };
}

function buildStats(rows: DepartmentAppointmentDTO[]): AppointmentStat[] {
  const total = rows.length;
  const completed = rows.filter((r) => r.status === "COMPLETED").length;
  const scheduled = rows.filter((r) => r.status === "BOOKED").length;
  const cancelled = rows.filter((r) => r.status === "CANCELLED").length;

  return [
    {
      title: "Total Appointments",
      value: total,
      change: "",
      description: "In this department",
      trend: "positive",
      iconName: "calendar",
    },
    {
      title: "Completed",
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
      title: "Cancelled",
      value: cancelled,
      change: "",
      description: "Cancelled tickets",
      trend: cancelled > 0 ? "negative" : "positive",
      iconName: "x-circle",
    },
  ];
}

function buildTrends(rows: DepartmentAppointmentDTO[]): AppointmentTrendsData[] {
  const byDay = new Map<string, number>();
  for (const row of rows) {
    if (!row.startTime) continue;
    const day = new Date(row.startTime);
    if (Number.isNaN(day.getTime())) continue;
    const key = day.toLocaleDateString([], { weekday: "short" });
    byDay.set(key, (byDay.get(key) ?? 0) + 1);
  }
  return Array.from(byDay.entries()).map(([day, appointments]) => ({ day, appointments }));
}

export const appointmentService = {
  /** Departments the admin can filter appointments by (the API is department scoped). */
  async getDepartments(): Promise<Department[]> {
    const res = await api.get<ApiResponse<Department[]>>("/departments/get-all");
    return res.data.data ?? [];
  },

  async getAppointments(departmentId: string, date?: string): Promise<Appointment[]> {
    const res = await api.get<ApiResponse<DepartmentAppointmentDTO[]>>(
      "/appointments/department",
      { params: date ? { departmentId, date } : { departmentId } }
    );
    return (res.data.data ?? []).map(toAppointment);
  },

  async getAppointmentStats(departmentId: string, date?: string): Promise<AppointmentStat[]> {
    const res = await api.get<ApiResponse<DepartmentAppointmentDTO[]>>(
      "/appointments/department",
      { params: date ? { departmentId, date } : { departmentId } }
    );
    return buildStats(res.data.data ?? []);
  },

  async getAppointmentTrends(departmentId: string, date?: string): Promise<AppointmentTrendsData[]> {
    const res = await api.get<ApiResponse<DepartmentAppointmentDTO[]>>(
      "/appointments/department",
      { params: date ? { departmentId, date } : { departmentId } }
    );
    return buildTrends(res.data.data ?? []);
  },
};
