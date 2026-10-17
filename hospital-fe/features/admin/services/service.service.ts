import { api } from "@/lib/axios";
import { ApiResponse } from "@/components/types/ApiResponse";
import {
  HospitalService,
  CreateServiceRequest,
  UpdateServiceRequest,
} from "@/features/admin/types/service";

export const serviceService = {
  /**
   * GET /api/v1/services/get-all
   * Supports optional departmentId and isActive query parameters.
   */
  getAllServices: async (
    departmentId?: string,
    isActive?: boolean
  ): Promise<HospitalService[]> => {
    const params: Record<string, string | boolean> = {};
    if (departmentId && departmentId !== "ALL") {
      params.departmentId = departmentId;
    }
    if (typeof isActive === "boolean") {
      params.isActive = isActive;
    }

    const response = await api.get<ApiResponse<HospitalService[]>>(
      "/services/get-all",
      { params }
    );
    return response.data.data;
  },

  /**
   * GET /api/v1/services/:id
   */
  getServiceById: async (serviceId: string): Promise<HospitalService> => {
    const response = await api.get<ApiResponse<HospitalService>>(
      `/services/${serviceId}`
    );
    return response.data.data;
  },

  /**
   * POST /api/v1/services
   */
  createService: async (
    data: CreateServiceRequest
  ): Promise<HospitalService> => {
    const response = await api.post<ApiResponse<HospitalService>>(
      "/services",
      data
    );
    return response.data.data;
  },

  /**
   * PUT /api/v1/services/:id
   */
  updateService: async (
    serviceId: string,
    data: UpdateServiceRequest
  ): Promise<HospitalService> => {
    const response = await api.put<ApiResponse<HospitalService>>(
      `/services/${serviceId}`,
      data
    );
    return response.data.data;
  },

  /**
   * DELETE /api/v1/services/:id
   */
  deleteService: async (serviceId: string): Promise<ApiResponse<object>> => {
    const response = await api.delete<ApiResponse<object>>(
      `/services/${serviceId}`
    );
    return response.data;
  },

  /**
   * PATCH /api/v1/services/:id/status?isActive={boolean}
   */
  updateServiceStatus: async (
    serviceId: string,
    isActive: boolean
  ): Promise<ApiResponse<object>> => {
    const response = await api.patch<ApiResponse<object>>(
      `/services/${serviceId}/status`,
      null,
      {
        params: { isActive },
      }
    );
    return response.data;
  },
};
