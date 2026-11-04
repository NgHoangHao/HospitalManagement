import {
  StaffBreakdown,
  DepartmentStat,
} from "@/features/admin/types/department";

export const mockDepartmentStats: DepartmentStat[] = [
  {
    title: "Total Departments",
    value: "8",
    subtext: "with 1,475 staff in total",
    iconName: "building",
  },
  {
    title: "Total Specialties",
    value: "24",
    subtext: "with 73 average staff per doctor",
    iconName: "specialty",
  },
  {
    title: "Average Team per Department",
    value: "45",
    subtext: "increase +2.4% than last year",
    iconName: "users",
    trend: "+2.4%",
  },
];

export const mockStaffBreakdown: StaffBreakdown[] = [
  {
    department: "Medicine",
    supportStaff: 16,
    specialists: 0,
    nurses: 18,
    doctors: 27,
  },
  {
    department: "Pediatrics",
    supportStaff: 13,
    specialists: 8,
    nurses: 0,
    doctors: 10,
  },
  {
    department: "Cardiology",
    supportStaff: 0,
    specialists: 22,
    nurses: 6,
    doctors: 16,
  },
  {
    department: "Orthopedics",
    supportStaff: 0,
    specialists: 27,
    nurses: 25,
    doctors: 27,
  },
  {
    department: "Dermatology",
    supportStaff: 9,
    specialists: 0,
    nurses: 10,
    doctors: 14,
  },
  {
    department: "Neurology",
    supportStaff: 10,
    specialists: 0,
    nurses: 15,
    doctors: 11,
  },
  {
    department: "Radiology",
    supportStaff: 6,
    specialists: 6,
    nurses: 5,
    doctors: 6,
  },
  {
    department: "Care",
    supportStaff: 0,
    specialists: 31,
    nurses: 21,
    doctors: 26,
  },
];
