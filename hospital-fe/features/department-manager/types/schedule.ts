// Schedule view-model types owned by the department-manager feature.
// Mirrors com.example.HospitalBE.schedule.generation.dto.response.ScheduleAssignmentResponse

export type ScheduleStatus = "GENERATED" | "MANUAL" | "PUBLISHED" | "CANCELLED";

export type ScheduleType = "ROOM_ASSIGNED" | "HOSPITAL_DUTY";

export interface ScheduleDoctorAssignment {
  scheduleAssignmentId: string;
  doctorId: string;
  doctorName: string;
  workingMinutes: number;
  overtime: boolean;
  status: ScheduleStatus;
}

export interface ScheduleAssignment {
  roomId: string | null;
  roomName: string | null;
  shiftId: string;
  shiftName: string;
  workDate: string;
  startTime: string;
  endTime: string;
  departmentName: string;
  type: ScheduleType;
  status: ScheduleStatus;
  doctors: ScheduleDoctorAssignment[];
}
