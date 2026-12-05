import { api } from "@/lib/axios";
import { ApiResponse } from "@/components/types/ApiResponse";
import {
  MedicalRecord,
  MedicalRecordCreatePayload,
  MedicalRecordPageRequest,
  MedicalRecordSummary,
  MedicalRecordUpdatePayload,
  PageResponse,
  PatientVisitHistory,
  PrescriptionPayload,
  PrescriptionResult,
} from "../types";

function extractApiError(error: unknown, fallback: string): string {
  if (typeof error === "object" && error !== null && "response" in error) {
    const response = (error as { response?: { data?: { message?: string } } }).response;
    if (response?.data?.message) {
      return response.data.message;
    }
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}

export const medicalRecordService = {
  async getPage(request: MedicalRecordPageRequest = {}): Promise<PageResponse<MedicalRecordSummary>> {
    const payload = {
      page: request.page ?? 1,
      size: request.size ?? 10,
      sortDirection: request.sortDirection ?? "DESC",
      search: request.search?.trim() || undefined,
      filter: request.filter && Object.keys(request.filter).length > 0 ? request.filter : undefined,
    };
    try {
      const res = await api.post<ApiResponse<PageResponse<MedicalRecordSummary>>>(
        "/medical-records/page",
        payload
      );
      return res.data.data;
    } catch (error) {
      throw new Error(extractApiError(error, "Failed to load medical records"));
    }
  },

  async getById(recordId: string): Promise<MedicalRecord> {
    try {
      const res = await api.get<ApiResponse<MedicalRecord>>(`/medical-records/${recordId}`);
      return res.data.data;
    } catch (error) {
      throw new Error(extractApiError(error, "Failed to load the medical record"));
    }
  },

  async create(payload: MedicalRecordCreatePayload): Promise<MedicalRecord> {
    try {
      const res = await api.post<ApiResponse<MedicalRecord>>("/medical-records", payload);
      return res.data.data;
    } catch (error) {
      throw new Error(extractApiError(error, "Failed to create the medical record"));
    }
  },

  async update(recordId: string, payload: MedicalRecordUpdatePayload): Promise<MedicalRecord> {
    try {
      const res = await api.put<ApiResponse<MedicalRecord>>(`/medical-records/${recordId}`, payload);
      return res.data.data;
    } catch (error) {
      throw new Error(extractApiError(error, "Failed to update the medical record"));
    }
  },

  async confirm(recordId: string): Promise<MedicalRecord> {
    try {
      const res = await api.post<ApiResponse<MedicalRecord>>(`/medical-records/${recordId}/confirm`);
      return res.data.data;
    } catch (error) {
      throw new Error(extractApiError(error, "Failed to confirm the medical record"));
    }
  },

  async cancel(recordId: string, reason: string): Promise<MedicalRecord> {
    try {
      const res = await api.post<ApiResponse<MedicalRecord>>(`/medical-records/${recordId}/cancel`, {
        reason,
      });
      return res.data.data;
    } catch (error) {
      throw new Error(extractApiError(error, "Failed to cancel the medical record"));
    }
  },

  /** Saves the prescription through the dedicated prescription API. */
  async createPrescription(payload: PrescriptionPayload): Promise<PrescriptionResult> {
    try {
      const res = await api.post<ApiResponse<PrescriptionResult>>("/prescriptions", payload);
      return res.data.data;
    } catch (error) {
      throw new Error(extractApiError(error, "Failed to save the prescription"));
    }
  },

  async updatePrescription(
    idOrRecordId: string,
    payload: PrescriptionPayload
  ): Promise<PrescriptionResult> {
    try {
      const res = await api.put<ApiResponse<PrescriptionResult>>(
        `/prescriptions/${idOrRecordId}`,
        payload
      );
      return res.data.data;
    } catch (error) {
      throw new Error(extractApiError(error, "Failed to update the prescription"));
    }
  },

  async deletePrescription(idOrRecordId: string): Promise<void> {
    try {
      await api.delete<ApiResponse<void>>(`/prescriptions/${idOrRecordId}`);
    } catch (error) {
      throw new Error(extractApiError(error, "Failed to delete the prescription"));
    }
  },

  async getPatientHistory(patientId: string): Promise<PatientVisitHistory[]> {
    try {
      const res = await api.get<ApiResponse<PatientVisitHistory[]>>(
        `/medical-records/patient/${patientId}`
      );
      return res.data.data ?? [];
    } catch (error) {
      throw new Error(extractApiError(error, "Failed to load the patient history"));
    }
  },

  /** Patient endpoints: the backend scopes the result to the caller. */
  async getMine(): Promise<MedicalRecordSummary[]> {
    try {
      const res = await api.get<ApiResponse<MedicalRecordSummary[]>>("/medical-records/my");
      return res.data.data ?? [];
    } catch (error) {
      throw new Error(extractApiError(error, "Failed to load your medical records"));
    }
  },

  async getMineById(recordId: string): Promise<MedicalRecord> {
    try {
      const res = await api.get<ApiResponse<MedicalRecord>>(`/medical-records/my/${recordId}`);
      return res.data.data;
    } catch (error) {
      throw new Error(extractApiError(error, "Failed to load your medical record"));
    }
  },
};
