import { api } from "@/lib/axios";
import { ApiResponse } from "@/components/types/ApiResponse";
import { DepartmentPatientQueueItem } from "@/features/department-manager/types/patient-queue";

/**
 * Patients booked into the caller's department.
 *
 * The backend resolves the department from the JWT, so no department id is sent. The list is
 * built from appointments, not from the patient table: a person only enters the department's
 * queue after a successful booking and payment.
 */
export const departmentPatientService = {
  async getQueue(date?: string): Promise<DepartmentPatientQueueItem[]> {
    const res = await api.get<ApiResponse<DepartmentPatientQueueItem[]>>(
      "/appointments/department",
      { params: date ? { date } : undefined }
    );
    return res.data.data ?? [];
  },
};
