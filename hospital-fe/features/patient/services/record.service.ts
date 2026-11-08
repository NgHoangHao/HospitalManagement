import { api } from "@/lib/axios";
import { ApiResponse } from "@/components/types/ApiResponse";
import {
  MedicalRecord,
  PatientRecordDTO,
  ResultResponseDTO,
  PrescriptionResponseDTO,
  MedicalRecordPageRequest,
  PageResponse,
} from "../types";

export const recordService = {
  async getMedicalRecordsPage(
    request: MedicalRecordPageRequest = {}
  ): Promise<PageResponse<PatientRecordDTO>> {
    const page = request.page ?? 1;
    const size = request.size ?? 10;
    const payload: Record<string, unknown> = {
      page,
      size,
      sortDirection: request.sortDirection ?? "DESC",
    };

    if (request.search && request.search.trim()) {
      payload.search = request.search.trim();
    }

    if (request.filter && Object.keys(request.filter).length > 0) {
      payload.filter = request.filter;
    }

    const res = await api.post<
      ApiResponse<PageResponse<PatientRecordDTO>>
    >("/medical-records/page-by-patient", payload);

    const pageData = res.data.data;
    const dtoList = pageData?.data || [];

    return {
      data: dtoList,
      page: pageData?.page ?? page,
      size: pageData?.size ?? size,
      totalElements: pageData?.totalElements ?? dtoList.length,
      totalPages: pageData?.totalPages ?? 1,
      isLast: pageData?.isLast ?? true,
      totalRecords: pageData?.totalRecords,
    };
  },

  async getTestResultsByMedicalRecord(
    medicalRecordId: string
  ): Promise<ResultResponseDTO[]> {
    const res = await api.get<ApiResponse<ResultResponseDTO[]>>(
      `/test-results/medical-record/${encodeURIComponent(medicalRecordId)}`
    );
    return res.data.data || [];
  },

  async getPrescriptionByMedicalRecord(
    medicalId: string
  ): Promise<PrescriptionResponseDTO | null> {
    const res = await api.get<ApiResponse<PrescriptionResponseDTO>>(
      `/prescriptions/record/${encodeURIComponent(medicalId)}`
    );
    return res.data.data || null;
  },

  async getMedicalRecords(): Promise<MedicalRecord[]> {
    // Medical records are served by the backend; mock data is intentionally not used.
    return [];
  },

  async getMedicalRecordById(id: string): Promise<MedicalRecord | undefined> {
    void id;
    return undefined;
  },
};

