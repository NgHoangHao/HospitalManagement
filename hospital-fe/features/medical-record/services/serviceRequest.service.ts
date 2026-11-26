import { api } from "@/lib/axios";
import { ApiResponse } from "@/components/types/ApiResponse";
import {
  ServiceCompletePayload,
  ServiceOrderPayload,
  ServiceRequest,
} from "../types/serviceRequest";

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

/**
 * Services the doctor orders during a visit.
 *
 * The doctor's order is authoritative: there is no patient accept/decline step, and
 * staff work each room's list in the order the doctor ordered it (no queue number).
 */
export const serviceRequestService = {
  async order(recordId: string, payload: ServiceOrderPayload): Promise<ServiceRequest> {
    try {
      const res = await api.post<ApiResponse<ServiceRequest>>(
        `/service-requests/record/${encodeURIComponent(recordId)}`,
        payload
      );
      return res.data.data;
    } catch (error) {
      throw new Error(extractApiError(error, "Failed to order the service"));
    }
  },

  async getByRecord(recordId: string): Promise<ServiceRequest[]> {
    try {
      const res = await api.get<ApiResponse<ServiceRequest[]>>(
        `/service-requests/record/${encodeURIComponent(recordId)}`
      );
      return res.data.data ?? [];
    } catch (error) {
      throw new Error(extractApiError(error, "Failed to load the ordered services"));
    }
  },

  /** The patient's own view of the services ordered for their visit. */
  async getMyRecordServices(recordId: string): Promise<ServiceRequest[]> {
    try {
      const res = await api.get<ApiResponse<ServiceRequest[]>>(
        `/service-requests/my/record/${encodeURIComponent(recordId)}`
      );
      return res.data.data ?? [];
    } catch (error) {
      throw new Error(extractApiError(error, "Failed to load your services"));
    }
  },

  async getById(requestId: string): Promise<ServiceRequest> {
    try {
      const res = await api.get<ApiResponse<ServiceRequest>>(
        `/service-requests/${encodeURIComponent(requestId)}`
      );
      return res.data.data;
    } catch (error) {
      throw new Error(extractApiError(error, "Failed to load the service request"));
    }
  },

  /** Work list for one room, oldest order first. */
  async getRoomWork(roomId: string): Promise<ServiceRequest[]> {
    try {
      const res = await api.get<ApiResponse<ServiceRequest[]>>(
        `/service-requests/room/${encodeURIComponent(roomId)}/work`
      );
      return res.data.data ?? [];
    } catch (error) {
      throw new Error(extractApiError(error, "Failed to load the room work list"));
    }
  },

  async getDepartmentWork(departmentId: string): Promise<ServiceRequest[]> {
    try {
      const res = await api.get<ApiResponse<ServiceRequest[]>>(
        `/service-requests/department/${encodeURIComponent(departmentId)}/work`
      );
      return res.data.data ?? [];
    } catch (error) {
      throw new Error(extractApiError(error, "Failed to load the department work list"));
    }
  },

  async getUnassigned(): Promise<ServiceRequest[]> {
    try {
      const res = await api.get<ApiResponse<ServiceRequest[]>>("/service-requests/unassigned");
      return res.data.data ?? [];
    } catch (error) {
      throw new Error(extractApiError(error, "Failed to load unassigned services"));
    }
  },

  async assignRoom(requestId: string, roomId: string): Promise<ServiceRequest> {
    try {
      const res = await api.post<ApiResponse<ServiceRequest>>(
        `/service-requests/${encodeURIComponent(requestId)}/assign`,
        { roomId }
      );
      return res.data.data;
    } catch (error) {
      throw new Error(extractApiError(error, "Failed to assign the room"));
    }
  },

  async start(requestId: string): Promise<ServiceRequest> {
    try {
      const res = await api.post<ApiResponse<ServiceRequest>>(
        `/service-requests/${encodeURIComponent(requestId)}/start`
      );
      return res.data.data;
    } catch (error) {
      throw new Error(extractApiError(error, "Failed to start the service"));
    }
  },

  async complete(
    requestId: string,
    payload: ServiceCompletePayload = {}
  ): Promise<ServiceRequest> {
    try {
      const res = await api.post<ApiResponse<ServiceRequest>>(
        `/service-requests/${encodeURIComponent(requestId)}/complete`,
        payload
      );
      return res.data.data;
    } catch (error) {
      throw new Error(extractApiError(error, "Failed to complete the service"));
    }
  },

  async confirmComplete(
    requestId: string,
    payload: ServiceCompletePayload = {}
  ): Promise<ServiceRequest> {
    try {
      const res = await api.post<ApiResponse<ServiceRequest>>(
        `/service-requests/${encodeURIComponent(requestId)}/confirm-complete`,
        payload
      );
      return res.data.data;
    } catch (error) {
      throw new Error(extractApiError(error, "Failed to confirm service completion"));
    }
  },

  async hold(requestId: string, reason: string): Promise<ServiceRequest> {
    try {
      const res = await api.post<ApiResponse<ServiceRequest>>(
        `/service-requests/${encodeURIComponent(requestId)}/hold`,
        { reason }
      );
      return res.data.data;
    } catch (error) {
      throw new Error(extractApiError(error, "Failed to put the service on hold"));
    }
  },

  async resume(requestId: string): Promise<ServiceRequest> {
    try {
      const res = await api.post<ApiResponse<ServiceRequest>>(
        `/service-requests/${encodeURIComponent(requestId)}/resume`
      );
      return res.data.data;
    } catch (error) {
      throw new Error(extractApiError(error, "Failed to resume the service"));
    }
  },

  async cancel(requestId: string, reason: string): Promise<ServiceRequest> {
    try {
      const res = await api.post<ApiResponse<ServiceRequest>>(
        `/service-requests/${encodeURIComponent(requestId)}/cancel`,
        { reason }
      );
      return res.data.data;
    } catch (error) {
      throw new Error(extractApiError(error, "Failed to cancel the service"));
    }
  },
};
