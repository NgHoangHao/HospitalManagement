"use client";

import { useQuery } from "@tanstack/react-query";
import { tokenManager } from "@/lib/token-manager";
import { departmentScheduleService } from "../services/schedule.service";

export const departmentSchedulesQueryKey = (startDate: string, endDate: string) =>
  ["department-manager", "schedules", startDate, endDate] as const;

export function useDepartmentSchedules(startDate: string, endDate: string) {
  return useQuery({
    queryKey: departmentSchedulesQueryKey(startDate, endDate),
    queryFn: () => departmentScheduleService.getSchedules(startDate, endDate),
    enabled: Boolean(startDate && endDate) && tokenManager.hasAccessToken(),
  });
}
