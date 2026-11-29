import { ScheduleAssignment } from "./schedule";

export type GenerationStatus =
  | "CREATED"
  | "RUNNING"
  | "GENERATED"
  | "VALIDATED"
  | "FAILED"
  | "PUBLISHED"
  | "CANCELLED";

export type ViolationType =
  | "TARGET_SHORTAGE"
  | "INVALID_DOCTOR_DEPARTMENT"
  | "ROOM_CAPACITY_EXCEEDED"
  | "SHIFT_OVERLAP";

export interface ScheduleGenerationItem {
  id: string;
  departmentId: string | null;
  departmentName: string | null;
  year: number;
  month: number;
  status: GenerationStatus;
  startedAt: string | null;
  completedAt: string | null;
  totalDoctors: number;
  targetMinutes: number;
  assignedMinutes: number;
  shortageMinutes: number;
  errorMessage: string | null;
}

export interface ScheduleSummaryItem {
  id: string;
  doctorId: string;
  doctorName: string;
  specialty: string | null;
  targetMinutes: number;
  assignedMinutes: number;
  shortageMinutes: number;
  roomAssignedMinutes: number;
  hospitalDutyMinutes: number;
  targetFulfilled: boolean;
}

export interface ScheduleViolationItem {
  id: string;
  doctorId: string | null;
  doctorName: string | null;
  workDate: string | null;
  type: ViolationType;
  message: string;
  minutes: number;
}

export interface ScheduleGenerationDetail {
  generation: ScheduleGenerationItem;
  summaries: ScheduleSummaryItem[];
  violations: ScheduleViolationItem[];
  assignments: ScheduleAssignment[];
}

export interface GenerateSchedulePayload {
  year: number;
  month: number;
}
