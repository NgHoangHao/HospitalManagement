"use client";

import { useQuery } from "@tanstack/react-query";
import { tokenManager } from "@/lib/token-manager";
import { departmentPatientService } from "../services/patient-queue.service";

export const departmentPatientQueueKey = (date: string | undefined) =>
  ["department-manager", "patient-queue", date ?? "all"] as const;

export function useDepartmentPatientQueue(date?: string) {
  return useQuery({
    queryKey: departmentPatientQueueKey(date),
    queryFn: () => departmentPatientService.getQueue(date),
    enabled: tokenManager.hasAccessToken(),
  });
}
