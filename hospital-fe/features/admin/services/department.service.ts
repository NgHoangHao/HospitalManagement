import {
  Department,
  StaffBreakdown,
  DepartmentStat,
  DepartmentRequest,
} from "@/features/admin/types/department";
import {
  mockDepartments,
  mockStaffBreakdown,
  mockDepartmentStats,
} from "@/features/admin/data/mock/departments";
import { api } from "@/lib/axios";
import { ApiResponse } from "@/components/types/ApiResponse";

export const departmentService = {
  async getDepartments(): Promise<Department[]> {
    return Promise.resolve([...mockDepartments]);
  },

  async getStaffBreakdown(): Promise<StaffBreakdown[]> {
    return Promise.resolve([...mockStaffBreakdown]);
  },

  async getDepartmentStats(): Promise<DepartmentStat[]> {
    return Promise.resolve([...mockDepartmentStats]);
  },
  getAllDepartments: async (): Promise<ApiResponse<Department[]>> => {
    const response = await api.get<ApiResponse<Department[]>>("/departments");
    return response.data;
  },
  createDepartment: async (departmentData: DepartmentRequest): Promise<ApiResponse<null>> => {
    const formData = new FormData();
    formData.append("departmentName", departmentData.departmentName);
    formData.append("description", departmentData.description);
    formData.append("status", departmentData.status);
    if (departmentData.imageUrl) {
      formData.append("imageUrl", departmentData.imageUrl);
    }
    const response = await api.post<ApiResponse<null>>("/departments", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  }
};
