import {
  Department,
  StaffBreakdown,
  DepartmentStat,
} from "@/src/types/department";
import {
  mockDepartments,
  mockStaffBreakdown,
  mockDepartmentStats,
} from "@/src/data/mock/departments";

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
