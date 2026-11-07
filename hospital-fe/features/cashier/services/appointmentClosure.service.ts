import { api } from "@/lib/axios";
import { ApiResponse } from "@/components/types/ApiResponse";

/**
 * Closes a visit the doctor already completed, on behalf of the patient.
 * CLOSED is the final appointment state; whoever closes it is recorded.
 */
export const appointmentClosureService = {
  async confirmClosureForPatient(appointmentId: string): Promise<void> {
    await api.post<ApiResponse<unknown>>(
      `/appointments/${encodeURIComponent(appointmentId)}/confirm-closure`
    );
  },
};
