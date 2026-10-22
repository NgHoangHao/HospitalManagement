import { api } from "@/lib/axios";
import { ApiResponse } from "@/components/types/ApiResponse";
import { DoctorScheduleResponse } from "../types";

export interface GetDoctorScheduleParams {
  from?: string; // "YYYY-MM-DD"
  to?: string;   // "YYYY-MM-DD"
}

export const doctorScheduleService = {
  /**
   * Fetch doctor work schedules from API.
   * Endpoint: GET /api/v1/doctors/schedule?from=YYYY-MM-DD&to=YYYY-MM-DD
   */
  getDoctorSchedule: async (
    params?: GetDoctorScheduleParams
  ): Promise<DoctorScheduleResponse[]> => {
    const queryParams: Record<string, string> = {};
    if (params?.from) queryParams.from = params.from;
    if (params?.to) queryParams.to = params.to;

    const response = await api.get<ApiResponse<DoctorScheduleResponse[]>>(
      "/doctors/schedule",
      { params: queryParams }
    );

    return response.data?.data ?? [];
  },
};
