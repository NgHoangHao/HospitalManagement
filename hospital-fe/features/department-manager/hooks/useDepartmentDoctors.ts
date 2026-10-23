"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { toast } from "sonner";

import {
  DoctorCreateInput,
  DoctorUpdateInput,
} from "@/features/department-manager/types/doctor";
import { departmentDoctorService } from "../services/doctor.service";

export const DEPARTMENT_DOCTORS_QUERY_KEY = ["department-manager", "doctors"] as const;
export const departmentDoctorQueryKey = (doctorId: string) =>
  ["department-manager", "doctor", doctorId] as const;

function errorMessage(error: unknown, fallback: string): string {
  const axiosError = error as AxiosError<{ message?: string }>;
  return axiosError?.response?.data?.message || fallback;
}

export function useDepartmentDoctors() {
  return useQuery({
    queryKey: DEPARTMENT_DOCTORS_QUERY_KEY,
    queryFn: departmentDoctorService.getDoctors,
  });
}

export function useDepartmentDoctor(doctorId: string | undefined) {
  return useQuery({
    queryKey: departmentDoctorQueryKey(doctorId ?? ""),
    queryFn: () => departmentDoctorService.getDoctorById(doctorId as string),
    enabled: Boolean(doctorId),
  });
}

export function useCreateDepartmentDoctor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: DoctorCreateInput) => departmentDoctorService.createDoctor(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: DEPARTMENT_DOCTORS_QUERY_KEY });
      toast.success("ÄÃ£ thÃªm bÃ¡c sÄ© vÃ o khoa");
    },
    onError: (error) => {
      toast.error(errorMessage(error, "KhÃ´ng thá»ƒ thÃªm bÃ¡c sÄ©"));
    },
  });
}

export function useUpdateDepartmentDoctor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ doctorId, input }: { doctorId: string; input: DoctorUpdateInput }) =>
      departmentDoctorService.updateDoctor(doctorId, input),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: DEPARTMENT_DOCTORS_QUERY_KEY });
      queryClient.invalidateQueries({
        queryKey: departmentDoctorQueryKey(variables.doctorId),
      });
      toast.success("ÄÃ£ cáº­p nháº­t thÃ´ng tin bÃ¡c sÄ©");
    },
    onError: (error) => {
      toast.error(errorMessage(error, "KhÃ´ng thá»ƒ cáº­p nháº­t bÃ¡c sÄ©"));
    },
  });
}

export function useDeactivateDepartmentDoctor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (doctorId: string) => departmentDoctorService.deactivateDoctor(doctorId),
    onSuccess: (_data, doctorId) => {
      queryClient.invalidateQueries({ queryKey: DEPARTMENT_DOCTORS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: departmentDoctorQueryKey(doctorId) });
      toast.success("ÄÃ£ ngá»«ng hoáº¡t Ä‘á»™ng bÃ¡c sÄ©");
    },
    onError: (error) => {
      toast.error(errorMessage(error, "KhÃ´ng thá»ƒ ngá»«ng hoáº¡t Ä‘á»™ng bÃ¡c sÄ©"));
    },
  });
}

export function useActivateDepartmentDoctor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (doctorId: string) => departmentDoctorService.activateDoctor(doctorId),
    onSuccess: (_data, doctorId) => {
      queryClient.invalidateQueries({ queryKey: DEPARTMENT_DOCTORS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: departmentDoctorQueryKey(doctorId) });
      toast.success("ÄÃ£ kÃ­ch hoáº¡t bÃ¡c sÄ©");
    },
    onError: (error) => {
      toast.error(errorMessage(error, "KhÃ´ng thá»ƒ kÃ­ch hoáº¡t bÃ¡c sÄ©"));
    },
  });
}
