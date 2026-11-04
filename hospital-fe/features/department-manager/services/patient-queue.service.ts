import { api } from "@/lib/axios";
import { ApiResponse } from "@/components/types/ApiResponse";
import {
  DepartmentPatientPage,
  DepartmentPatientQueueItem,
} from "@/features/department-manager/types/patient-queue";

export interface DepartmentPatientQuery {
  /** 1-based page number. */
  page?: number;
  /** Page size, capped by the backend at 100. */
  size?: number;
  /** Optional ISO day (YYYY-MM-DD) to restrict the queue to a single day. */
  date?: string;
}

/**
 * Patients booked into a department.
 *
 * The list is built from appointments, not from the patient table: a person only enters the
 * department's queue after a successful booking and payment. A department may hold thousands
 * of patients, so the backend returns one page at a time. For a department manager the
 * backend also enforces that the department id matches the caller's department.
 */
export const departmentPatientService = {
  async getQueue(
    departmentId: string,
    query: DepartmentPatientQuery = {}
  ): Promise<DepartmentPatientPage> {
    const res = await api.get<ApiResponse<DepartmentPatientPage>>(
      `/departments/${departmentId}/patients`,
      {
        params: {
          page: query.page ?? 1,
          size: query.size ?? 10,
          ...(query.date ? { date: query.date } : {}),
        },
      }
    );
    const page = res.data.data;
    return { ...page, data: page?.data ?? [] };
  },

  async getPatientAppointments(
    departmentId: string,
    patientId: string
  ): Promise<DepartmentPatientQueueItem[]> {
    const res = await api.get<ApiResponse<DepartmentPatientQueueItem[]>>(
      `/departments/${departmentId}/patients/${patientId}`
    );
    return res.data.data ?? [];
  },
};
