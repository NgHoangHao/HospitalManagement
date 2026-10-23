import { api } from "@/lib/axios";
import { ApiResponse } from "@/components/types/ApiResponse";
import { ScheduleAssignment } from "@/features/department-manager/types/schedule";

/**
 * Schedule API for the department manager workspace.
 *
 * The backend resolves the department from the caller's JWT, so no department id is sent:
 * a manager always reads the schedule of its own department.
 */
export const departmentScheduleService = {
  async getSchedules(startDate: string, endDate: string): Promise<ScheduleAssignment[]> {
    const res = await api.get<ApiResponse<ScheduleAssignment[]>>(
      "/schedule-assignment/department",
      { params: { startDate, endDate } }
    );
    return res.data.data ?? [];
  },
};
