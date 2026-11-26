"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { doctorApiService, mapMeToProfile } from "../services/doctorApiService";
import { doctorQueueService } from "../services/doctorQueueService";
import { doctorScheduleService } from "../services/doctorScheduleService";
import { DoctorStatus } from "../types";

function localIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export const doctorKeys = {
  all: ["doctor"] as const,
  me: ["doctor", "me"] as const,
  status: ["doctor", "status"] as const,
  queue: (date?: string) => ["doctor", "queue", date ?? "today"] as const,
  todaySchedule: (date: string) => ["doctor", "schedule", "today", date] as const,
  visits: (params?: { from?: string; to?: string; status?: string }) =>
    ["doctor", "visits", params ?? {}] as const,
  patients: (search?: string) => ["doctor", "patients", search ?? ""] as const,
};

/** Queue for a day, refreshed on an interval so several devices stay in sync. */
export function useDoctorQueue(date?: string, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: doctorKeys.queue(date),
    queryFn: () => doctorQueueService.getMyQueueForUi(date),
    enabled: options?.enabled ?? true,
    refetchInterval: 20_000,
  });
}

export function useDoctorTodaySchedule(options?: { enabled?: boolean }) {
  const today = localIsoDate();
  return useQuery({
    queryKey: doctorKeys.todaySchedule(today),
    queryFn: () => doctorScheduleService.getDoctorSchedule({ from: today, to: today }),
    enabled: options?.enabled ?? true,
  });
}

export function useDoctorVisits(params?: { from?: string; to?: string; status?: string }, enabled = true) {
  return useQuery({
    queryKey: doctorKeys.visits(params),
    queryFn: () => doctorApiService.getVisits(params),
    enabled,
    placeholderData: (previous) => previous,
  });
}

export function useDoctorPatients(search?: string) {
  return useQuery({
    queryKey: doctorKeys.patients(search),
    queryFn: () => doctorApiService.getPatients(search),
    placeholderData: (previous) => previous,
  });
}

export function useDoctorMe() {
  return useQuery({
    queryKey: doctorKeys.me,
    queryFn: doctorApiService.getMe,
    select: (me) => ({
      raw: me,
      profile: mapMeToProfile(me),
    }),
  });
}

export function useDoctorStatus() {
  return useQuery({
    queryKey: doctorKeys.status,
    queryFn: doctorApiService.getStatus,
  });
}

export function useUpdateDoctorStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (status: DoctorStatus) => doctorApiService.updateStatus(status),
    onSuccess: (status) => {
      queryClient.setQueryData(doctorKeys.status, status);
    },
  });
}
