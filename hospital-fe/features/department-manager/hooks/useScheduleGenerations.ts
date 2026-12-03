"use client";

import { AxiosError } from "axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { tokenManager } from "@/lib/token-manager";
import { departmentScheduleGenerationService } from "../services/schedule-generation.service";
import { GenerateSchedulePayload } from "../types/schedule-generation";

export const scheduleGenerationsBaseKey = [
  "department-manager",
  "schedule-generations",
] as const;

export const scheduleGenerationDetailKey = (id: string) =>
  [...scheduleGenerationsBaseKey, "detail", id] as const;

function extractErrorMessage(error: unknown, fallback: string): string {
  const axiosError = error as AxiosError<{ message?: string }> | null;
  return axiosError?.response?.data?.message || fallback;
}

export function useScheduleGenerations() {
  return useQuery({
    queryKey: scheduleGenerationsBaseKey,
    queryFn: () => departmentScheduleGenerationService.getGenerations(),
    enabled: tokenManager.hasAccessToken(),
    refetchInterval: (query) => {
      const items = query.state.data ?? [];
      return items.some((item) => item.status === "RUNNING") ? 4000 : false;
    },
  });
}

export function useScheduleGenerationDetail(id: string | null) {
  return useQuery({
    queryKey: scheduleGenerationDetailKey(id ?? ""),
    queryFn: () => departmentScheduleGenerationService.getGenerationDetail(id!),
    enabled: Boolean(id) && tokenManager.hasAccessToken(),
  });
}

export function useGenerateSchedule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: GenerateSchedulePayload) =>
      departmentScheduleGenerationService.generateSchedule(payload),
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: scheduleGenerationsBaseKey });
      toast.success(
        `Draft schedule generated for ${String(created.month).padStart(2, "0")}/${created.year}`
      );
    },
    onError: (error) => {
      toast.error(
        extractErrorMessage(error, "Failed to generate monthly schedule")
      );
    },
  });
}

export function usePublishSchedule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      departmentScheduleGenerationService.publishSchedule(id),
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: scheduleGenerationsBaseKey });
      queryClient.invalidateQueries({
        queryKey: scheduleGenerationDetailKey(id),
      });
      queryClient.invalidateQueries({
        queryKey: ["department-manager", "schedules"],
      });
      toast.success("Schedule published to department doctors");
    },
    onError: (error) => {
      toast.error(extractErrorMessage(error, "Failed to publish schedule"));
    },
  });
}

export function useCancelSchedule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      departmentScheduleGenerationService.cancelSchedule(id),
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: scheduleGenerationsBaseKey });
      queryClient.invalidateQueries({
        queryKey: scheduleGenerationDetailKey(id),
      });
      queryClient.invalidateQueries({
        queryKey: ["department-manager", "schedules"],
      });
      toast.success("Schedule generation cancelled");
    },
    onError: (error) => {
      toast.error(extractErrorMessage(error, "Failed to cancel schedule"));
    },
  });
}
