// ── Backend contract ─────────────────────────────────────────────────────────
// Mirrors com.example.HospitalBE.schedule.generation.dto.response.ScheduleAssignmentResponse
// A room schedule is one room + date + shift and can contain several doctors.

export type ScheduleStatus =
  | "GENERATED"
  | "MANUAL"
  | "PUBLISHED"
  | "CANCELLED";

export type ScheduleType = "ROOM_ASSIGNED" | "HOSPITAL_DUTY";

/** Virtual room selector key representing Hospital Duty (no clinic room assigned). */
export const HOSPITAL_DUTY_VIEW_ID = "__HOSPITAL_DUTY__";

/** One doctor working inside a room schedule. */
export interface ScheduleDoctorAssignment {
  scheduleAssignmentId: string;
  doctorId: string;
  doctorName: string;
  workingMinutes: number;
  overtime: boolean;
  status: ScheduleStatus;
}

export interface ScheduleAssignmentResponse {
  roomId: string | null;
  roomName: string | null;
  shiftId: string;
  shiftName: string;
  workDate: string; // YYYY-MM-DD
  startTime: string; // LocalTime, usually HH:mm:ss
  endTime: string; // LocalTime, usually HH:mm:ss
  departmentName: string;
  type: ScheduleType;
  status: ScheduleStatus;
  doctors: ScheduleDoctorAssignment[];
}

export interface CreateScheduleRequest {
  doctorId: string;
  shiftId: string;
  roomId: string | null;
  workDate: string;
}

export interface ShiftOption {
  shiftId: string;
  shiftCode: string;
  shiftName: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  type: string;
  overnight: boolean;
  active: boolean;
}

export interface DoctorOption {
  doctorId: string;
  fullName: string;
  departmentId: string | null;
  departmentName: string | null;
}

// ── UI model ─────────────────────────────────────────────────────────────────
// Calendar components render one card per room schedule (shift block), with all
// doctors assigned to that room at that time.
export interface ScheduleItem {
  id: string;
  roomId: string | null;
  roomName: string | null;
  shiftId: string;
  shiftName: string;
  department: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  status: ScheduleStatus;
  type: ScheduleType;
  doctors: ScheduleDoctorAssignment[];
}

export interface NewScheduleInput {
  roomId: string;
  doctorId: string;
  shiftId: string;
  workDate: string;
}

export type CalendarViewMode = "week" | "day";

export interface DaySlotInfo {
  dayName: string; // "MON", "TUE", etc.
  dateNum: number; // 17, 18, etc.
  dateStr: string; // "2035-03-17"
  slotCount: number;
}
