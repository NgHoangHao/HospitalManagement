import { Role } from "@/features/auth/types/auth";

export const ROUTES = {
  login: "/login",

  admin: {
    root: "/admin",
    users: "/admin/users",
    doctors: "/admin/doctors",
    schedules: "/admin/schedules",
  },

  doctor: {
    root: "/doctor",
    schedule: "/doctor/schedule",
    profile: "/doctor/profile",
  },

  departmentManager: {
    root: "/department-manager",
    schedules: "/department-manager/schedules",
    rooms: "/department-manager/rooms",
  },
  cashier: {
    root: "/cashier",
    invoices: "/cashier/invoices",
  },
  patient: {
    root: "/patient",
    appointments: "/patient/appointments",
    invoices: "/patient/invoices",
  },

  forbidden: "/forbidden",
} as const;

export const ROLE_HOME: Record<Role, string> = {
  [Role.ADMIN]: ROUTES.admin.root,
  [Role.DOCTOR]: ROUTES.doctor.root,
  [Role.DEPARTMENTMANAGER]: ROUTES.departmentManager.root,
  [Role.CASHIER]: ROUTES.cashier.root,
  [Role.PATIENT]: ROUTES.patient.root,
};
