import {
  Department,
  DepartmentRequest,
} from "@/features/admin/types/department";
import { api } from "@/lib/axios";
import { ApiResponse } from "@/components/types/ApiResponse";

export const departmentService = {
  /** GET /api/v1/departments/get-all → returns the data array directly */
  getDepartments: async (): Promise<Department[]> => {
    const response = await api.get<ApiResponse<Department[]>>(
      "/departments/get-all"
    );
    return response.data.data;
  },

  /** GET /api/v1/departments/:id */
  getDepartmentById: async (departmentId: string): Promise<Department> => {
    const response = await api.get<ApiResponse<Department>>(
      `/departments/${departmentId}`
    );
    return response.data.data;
  },

  /** POST /api/v1/departments  (multipart/form-data) */
  createDepartment: async (
    departmentData: DepartmentRequest
  ): Promise<ApiResponse<null>> => {
    const formData = new FormData();
    formData.append("departmentName", departmentData.departmentName);
    formData.append("description", departmentData.description);
    formData.append("status", departmentData.status);
    if (departmentData.imageUrl) {
      formData.append("image", departmentData.imageUrl);
    }
    const response = await api.post<ApiResponse<null>>(
      "/departments",
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    );
    return response.data;
  },

  /** PUT /api/v1/departments/:id  (multipart/form-data) */
  updateDepartment: async (
    departmentId: string,
    departmentData: DepartmentRequest
  ): Promise<ApiResponse<null>> => {
    const formData = new FormData();
    formData.append("departmentName", departmentData.departmentName);
    formData.append("description", departmentData.description);
    formData.append("status", departmentData.status);
    if (departmentData.imageUrl) {
      formData.append("image", departmentData.imageUrl);
    }
    const response = await api.put<ApiResponse<null>>(
      `/departments/${departmentId}`,
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    );
    return response.data;
  },

  /** DELETE /api/v1/departments/:id */
  deleteDepartment: async (
    departmentId: string
  ): Promise<ApiResponse<null>> => {
    const response = await api.delete<ApiResponse<null>>(
      `/departments/${departmentId}`
    );
    return response.data;
  },
};
