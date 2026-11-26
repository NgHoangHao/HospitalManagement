"use client";

import { useQuery } from "@tanstack/react-query";
import { tokenManager } from "@/lib/token-manager";
import { departmentPatientService } from "../services/patient-queue.service";

export const departmentPatientQueueKey = (
  departmentId: string | undefined,
  date: string | undefined,
  page: number,
  size: number
) =>
  [
    "department-manager",
    "patient-queue",
    departmentId ?? "none",
    date ?? "all",
    page,
    size,
  ] as const;

export function useDepartmentPatientQueue(
  departmentId: string | undefined,
  date: string | undefined,
  page: number,
  size: number
) {
  return useQuery({
    queryKey: departmentPatientQueueKey(departmentId, date, page, size),
    queryFn: () =>
      departmentPatientService.getQueue(departmentId as string, {
        page,
        size,
        date,
      }),
    enabled: Boolean(departmentId) && tokenManager.hasAccessToken(),
    // Keep the previous page visible while the next one loads.
    placeholderData: (previous) => previous,
  });
}

export const departmentPatientAppointmentsKey = (
  departmentId: string | undefined,
  patientId: string
) =>
  [
    "department-manager",
    "patient-appointments",
    departmentId ?? "none",
    patientId,
  ] as const;

export function useDepartmentPatientAppointments(
  departmentId: string | undefined,
  patientId: string
) {
  return useQuery({
    queryKey: departmentPatientAppointmentsKey(departmentId, patientId),
    queryFn: () =>
      departmentPatientService.getPatientAppointments(
        departmentId as string,
        patientId
      ),
    enabled:
      Boolean(departmentId) &&
      Boolean(patientId) &&
      tokenManager.hasAccessToken(),
  });
}
