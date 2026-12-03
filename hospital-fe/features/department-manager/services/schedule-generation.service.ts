import { api } from "@/lib/axios";
import { ApiResponse } from "@/components/types/ApiResponse";
import {
  GenerateSchedulePayload,
  ScheduleGenerationDetail,
  ScheduleGenerationItem,
} from "@/features/department-manager/types/schedule-generation";

/**
 * Schedule generation API for the Department Manager workspace.
 * Every call is automatically scoped to the caller's department on the backend via JWT.
 */
export const departmentScheduleGenerationService = {
  async getGenerations(): Promise<ScheduleGenerationItem[]> {
    const res = await api.get<ApiResponse<ScheduleGenerationItem[]>>(
      "/schedule-generation"
    );
    return res.data.data ?? [];
  },

  async getGenerationDetail(id: string): Promise<ScheduleGenerationDetail> {
    const res = await api.get<ApiResponse<ScheduleGenerationDetail>>(
      `/schedule-generation/${id}`
    );
    return res.data.data;
  },

  async generateSchedule(
    payload: GenerateSchedulePayload
  ): Promise<ScheduleGenerationItem> {
    const res = await api.post<ApiResponse<ScheduleGenerationItem>>(
      "/schedule-generation",
      payload
    );
    return res.data.data;
  },

  async publishSchedule(id: string): Promise<void> {
    await api.post<ApiResponse<void>>(`/schedule-generation/${id}/publish`);
  },

  async cancelSchedule(id: string): Promise<void> {
    await api.patch<ApiResponse<void>>(`/schedule-generation/${id}/cancel`);
  },
};
