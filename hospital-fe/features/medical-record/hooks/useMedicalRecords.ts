"use client";

import { toast } from "sonner";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { medicalRecordService } from "../services/medicalRecord.service";
import {
  MedicalRecordCreatePayload,
  MedicalRecordPageRequest,
  MedicalRecordUpdatePayload,
  PrescriptionPayload,
} from "../types";

export const medicalRecordKeys = {
  all: ["medical-records"] as const,
  page: (request: MedicalRecordPageRequest) => ["medical-records", "page", request] as const,
  detail: (recordId: string) => ["medical-records", "detail", recordId] as const,
  mine: ["medical-records", "mine"] as const,
  mineDetail: (recordId: string) => ["medical-records", "mine", recordId] as const,
  results: (recordId: string) => ["test-results", "record", recordId] as const,
};

export function useMedicalRecords(request: MedicalRecordPageRequest, enabled = true) {
  return useQuery({
    queryKey: medicalRecordKeys.page(request),
    queryFn: () => medicalRecordService.getPage(request),
    enabled,
    placeholderData: (previous) => previous,
  });
}

export function useMedicalRecord(recordId: string | undefined) {
  return useQuery({
    queryKey: medicalRecordKeys.detail(recordId ?? ""),
    queryFn: () => medicalRecordService.getById(recordId as string),
    enabled: Boolean(recordId),
  });
}

export function useMyMedicalRecords(enabled = true) {
  return useQuery({
    queryKey: medicalRecordKeys.mine,
    queryFn: () => medicalRecordService.getMine(),
    enabled,
  });
}

export function useMyMedicalRecord(recordId: string | undefined) {
  return useQuery({
    queryKey: medicalRecordKeys.mineDetail(recordId ?? ""),
    queryFn: () => medicalRecordService.getMineById(recordId as string),
    enabled: Boolean(recordId),
  });
}

function useInvalidateRecords() {
  const queryClient = useQueryClient();
  return (recordId?: string) => {
    void queryClient.invalidateQueries({ queryKey: ["medical-records"] });
    if (recordId) {
      void queryClient.invalidateQueries({ queryKey: medicalRecordKeys.results(recordId) });
    }
  };
}

export function useCreateMedicalRecord() {
  const invalidate = useInvalidateRecords();
  return useMutation({
    mutationFn: (payload: MedicalRecordCreatePayload) => medicalRecordService.create(payload),
    onSuccess: (record) => {
      toast.success("Medical record created", {
        description: record.recordCode ?? undefined,
      });
      invalidate(record.recordId);
    },
    onError: (error: Error) => toast.error(error.message),
  });
}

export function useUpdateMedicalRecord(recordId: string) {
  const invalidate = useInvalidateRecords();
  return useMutation({
    mutationFn: (payload: MedicalRecordUpdatePayload) => medicalRecordService.update(recordId, payload),
    onSuccess: () => {
      toast.success("Medical record updated");
      invalidate(recordId);
    },
    onError: (error: Error) => toast.error(error.message),
  });
}

export function useConfirmMedicalRecord(recordId: string) {
  const queryClient = useQueryClient();
  const invalidate = useInvalidateRecords();
  return useMutation({
    mutationFn: () => medicalRecordService.confirm(recordId),
    onSuccess: () => {
      toast.success("Medical record confirmed and visit completed");
      invalidate(recordId);
      void queryClient.invalidateQueries({ queryKey: ["doctor"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });
}

export function useCancelMedicalRecord(recordId: string) {
  const invalidate = useInvalidateRecords();
  return useMutation({
    mutationFn: (reason: string) => medicalRecordService.cancel(recordId, reason),
    onSuccess: () => {
      toast.success("Medical record cancelled");
      invalidate(recordId);
    },
    onError: (error: Error) => toast.error(error.message),
  });
}

export function useSavePrescription(recordId: string) {
  const invalidate = useInvalidateRecords();
  return useMutation({
    mutationFn: ({
      payload,
      hasExisting,
    }: {
      payload: PrescriptionPayload;
      hasExisting: boolean;
    }) =>
      hasExisting
        ? medicalRecordService.updatePrescription(recordId, payload)
        : medicalRecordService.createPrescription(payload),
    onSuccess: (_result, variables) => {
      toast.success(variables.hasExisting ? "Prescription updated" : "Prescription added");
      invalidate(recordId);
    },
    onError: (error: Error) => toast.error(error.message),
  });
}
