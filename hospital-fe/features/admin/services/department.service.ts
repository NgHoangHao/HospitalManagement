import {
  Department,
  StaffBreakdown,
  DepartmentStat,
} from "@/features/admin/types/department";
import {
  mockDepartments,
  mockStaffBreakdown,
  mockDepartmentStats,
} from "@/features/admin/data/mock/departments";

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
};
