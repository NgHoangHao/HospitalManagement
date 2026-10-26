"use client";

import { toast } from "sonner";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { testResultService } from "../services/testResult.service";
import { TestResultCreatePayload, TestResultUpdatePayload } from "../types";
import { medicalRecordKeys } from "./useMedicalRecords";

export function useCreateTestResult(recordId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: TestResultCreatePayload) => testResultService.create(payload),
    onSuccess: () => {
      toast.success("Test result created");
      void queryClient.invalidateQueries({ queryKey: medicalRecordKeys.detail(recordId) });
      void queryClient.invalidateQueries({ queryKey: medicalRecordKeys.results(recordId) });
      void queryClient.invalidateQueries({ queryKey: ["medical-records", "page"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });
}

export function useUpdateTestResult(recordId: string, testResultId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: TestResultUpdatePayload) =>
      testResultService.update(testResultId, payload),
    onSuccess: () => {
      toast.success("Test result updated");
      void queryClient.invalidateQueries({ queryKey: medicalRecordKeys.detail(recordId) });
      void queryClient.invalidateQueries({ queryKey: medicalRecordKeys.results(recordId) });
    },
    onError: (error: Error) => toast.error(error.message),
  });
}

export function useVerifyTestResult(recordId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (testResultId: string) => testResultService.verify(testResultId),
    onSuccess: () => {
      toast.success("Test result verified");
      void queryClient.invalidateQueries({ queryKey: medicalRecordKeys.detail(recordId) });
      void queryClient.invalidateQueries({ queryKey: medicalRecordKeys.results(recordId) });
    },
    onError: (error: Error) => toast.error(error.message),
  });
}

export function useCancelTestResult(recordId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ testResultId, reason }: { testResultId: string; reason: string }) =>
      testResultService.cancel(testResultId, reason),
    onSuccess: () => {
      toast.success("Test result cancelled");
      void queryClient.invalidateQueries({ queryKey: medicalRecordKeys.detail(recordId) });
      void queryClient.invalidateQueries({ queryKey: medicalRecordKeys.results(recordId) });
    },
    onError: (error: Error) => toast.error(error.message),
  });
}
