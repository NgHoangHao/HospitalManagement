import { api } from "@/lib/axios";
import { ApiResponse } from "@/components/types/ApiResponse";
import { DoctorResponse } from "@/features/admin/types/doctor";
import {
  CreateScheduleRequest,
  DoctorOption,
  ScheduleAssignmentResponse,
  ShiftOption,
} from "@/features/admin/types/calendar";

/**
 * Schedule endpoints — baseURL already includes /api/v1.
 * Mirrors HospitalBE ScheduleAssignmentController, ShiftController and DoctorController.
 */
export const scheduleService = {
  /** GET /api/v1/schedule-assignment/by-room?roomId=&startDate=&endDate= */
  getRoomSchedules: async (
    roomId: string,
    startDate: string,
    endDate: string
  ): Promise<ScheduleAssignmentResponse[]> => {
    const response = await api.get<ApiResponse<ScheduleAssignmentResponse[]>>(
      "/schedule-assignment/by-room",
      { params: { roomId, startDate, endDate } }
    );
    return response.data.data ?? [];
  },

  /** GET /api/v1/schedule-assignment/hospital-duty?startDate=&endDate=&departmentId= */
  getHospitalDutySchedules: async (
    startDate: string,
    endDate: string,
    departmentId?: string | null
  ): Promise<ScheduleAssignmentResponse[]> => {
    const params: Record<string, string> = { startDate, endDate };
    if (departmentId && departmentId !== "__UNASSIGNED__") {
      params.departmentId = departmentId;
    }
    const response = await api.get<ApiResponse<ScheduleAssignmentResponse[]>>(
      "/schedule-assignment/hospital-duty",
      { params }
    );
    return response.data.data ?? [];
  },

  /** POST /api/v1/schedule-assignment */
  createSchedule: async (
    data: CreateScheduleRequest
  ): Promise<ScheduleAssignmentResponse> => {
    const response = await api.post<ApiResponse<ScheduleAssignmentResponse>>(
      "/schedule-assignment",
      data
    );
    return response.data.data;
  },

  /** DELETE /api/v1/schedule-assignment/:id (cancels the assignment) */
  cancelSchedule: async (scheduleAssignmentId: string): Promise<void> => {
    await api.delete<ApiResponse<null>>(
      `/schedule-assignment/${scheduleAssignmentId}`
    );
  },

  /** GET /api/v1/shifts/get-all */
  getShifts: async (): Promise<ShiftOption[]> => {
    const response = await api.get<ApiResponse<ShiftOption[]>>(
      "/shifts/get-all"
    );
    return response.data.data ?? [];
  },

  /** GET /api/v1/doctors — reduced to the fields the schedule form needs. */
  getDoctorOptions: async (): Promise<DoctorOption[]> => {
    const response = await api.get<ApiResponse<DoctorResponse[]>>("/doctors");
    return (response.data.data ?? []).map((doctor) => ({
      doctorId: doctor.doctorId,
      fullName: doctor.fullName ?? "(Unnamed doctor)",
      departmentId: doctor.departmentId,
      departmentName: doctor.departmentName,
    }));
  },
};
