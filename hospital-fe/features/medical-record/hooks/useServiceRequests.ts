"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { serviceRequestService } from "../services/serviceRequest.service";
import {
  ServiceCompletePayload,
  ServiceOrderPayload,
} from "../types/serviceRequest";
import { medicalRecordKeys } from "./useMedicalRecords";

export const serviceRequestKeys = {
  byRecord: (recordId: string) => ["service-requests", "record", recordId] as const,
  roomWork: (roomId: string) => ["service-requests", "room", roomId] as const,
  departmentWork: (departmentId: string) =>
    ["service-requests", "department", departmentId] as const,
  unassigned: ["service-requests", "unassigned"] as const,
};

/** Services ordered for one medical record. */
export function useServiceRequests(recordId: string | undefined) {
  return useQuery({
    queryKey: serviceRequestKeys.byRecord(recordId ?? ""),
    queryFn: () => serviceRequestService.getByRecord(recordId as string),
    enabled: Boolean(recordId),
  });
}

/** The patient's view of the services ordered for their own visit. */
export function useMyServiceRequests(recordId: string | undefined) {
  return useQuery({
    queryKey: [...serviceRequestKeys.byRecord(recordId ?? ""), "mine"] as const,
    queryFn: () => serviceRequestService.getMyRecordServices(recordId as string),
    enabled: Boolean(recordId),
  });
}

/** Pending work of one room, oldest doctor order first. */
export function useRoomWork(roomId: string | undefined) {
  return useQuery({
    queryKey: serviceRequestKeys.roomWork(roomId ?? ""),
    queryFn: () => serviceRequestService.getRoomWork(roomId as string),
    enabled: Boolean(roomId),
    refetchInterval: 20_000,
  });
}

export function useDepartmentWork(departmentId: string | undefined) {
  return useQuery({
    queryKey: serviceRequestKeys.departmentWork(departmentId ?? ""),
    queryFn: () => serviceRequestService.getDepartmentWork(departmentId as string),
    enabled: Boolean(departmentId),
    refetchInterval: 20_000,
  });
}

export function useUnassignedServices(enabled = true) {
  return useQuery({
    queryKey: serviceRequestKeys.unassigned,
    queryFn: () => serviceRequestService.getUnassigned(),
    enabled,
  });
}

function useInvalidate(recordId?: string) {
  const queryClient = useQueryClient();
  return () => {
    if (recordId) {
      void queryClient.invalidateQueries({ queryKey: serviceRequestKeys.byRecord(recordId) });
      void queryClient.invalidateQueries({ queryKey: medicalRecordKeys.detail(recordId) });
    }
    void queryClient.invalidateQueries({ queryKey: ["service-requests"] });
  };
}

export function useOrderService(recordId: string) {
  const invalidate = useInvalidate(recordId);
  return useMutation({
    mutationFn: (payload: ServiceOrderPayload) =>
      serviceRequestService.order(recordId, payload),
    onSuccess: (request) => {
      toast.success("Service ordered", {
        description: request.roomName
          ? `${request.serviceName} — ${request.roomName}`
          : `${request.serviceName} — waiting for a room`,
      });
      invalidate();
    },
    onError: (error: Error) => toast.error(error.message),
  });
}

export function useStartService(recordId?: string) {
  const invalidate = useInvalidate(recordId);
  return useMutation({
    mutationFn: (requestId: string) => serviceRequestService.start(requestId),
    onSuccess: () => {
      toast.success("Service started");
      invalidate();
    },
    onError: (error: Error) => toast.error(error.message),
  });
}

export function useCompleteService(recordId?: string) {
  const invalidate = useInvalidate(recordId);
  return useMutation({
    mutationFn: ({
      requestId,
      payload,
    }: {
      requestId: string;
      payload?: ServiceCompletePayload;
    }) => serviceRequestService.complete(requestId, payload),
    onSuccess: () => {
      toast.success("Service completed");
      invalidate();
    },
    onError: (error: Error) => toast.error(error.message),
  });
}

export function useConfirmCompleteService(recordId?: string) {
  const invalidate = useInvalidate(recordId);
  return useMutation({
    mutationFn: ({
      requestId,
      payload,
    }: {
      requestId: string;
      payload?: ServiceCompletePayload;
    }) => serviceRequestService.confirmComplete(requestId, payload),
    onSuccess: () => {
      toast.success("Service confirmed completed");
      invalidate();
    },
    onError: (error: Error) => toast.error(error.message),
  });
}

export function useHoldService(recordId?: string) {
  const invalidate = useInvalidate(recordId);
  return useMutation({
    mutationFn: ({ requestId, reason }: { requestId: string; reason: string }) =>
      serviceRequestService.hold(requestId, reason),
    onSuccess: () => {
      toast.success("Service put on hold");
      invalidate();
    },
    onError: (error: Error) => toast.error(error.message),
  });
}

export function useResumeService(recordId?: string) {
  const invalidate = useInvalidate(recordId);
  return useMutation({
    mutationFn: (requestId: string) => serviceRequestService.resume(requestId),
    onSuccess: () => {
      toast.success("Service resumed");
      invalidate();
    },
    onError: (error: Error) => toast.error(error.message),
  });
}

export function useCancelService(recordId?: string) {
  const invalidate = useInvalidate(recordId);
  return useMutation({
    mutationFn: ({ requestId, reason }: { requestId: string; reason: string }) =>
      serviceRequestService.cancel(requestId, reason),
    onSuccess: () => {
      toast.success("Service cancelled");
      invalidate();
    },
    onError: (error: Error) => toast.error(error.message),
  });
}
