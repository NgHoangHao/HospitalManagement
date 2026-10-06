import { Role } from "@/features/auth/types/auth";

export interface NavigationItem {
  title: string;
  href: string;
  roles: Role[];
}

export const navigation: NavigationItem[] = [
  {
    title: "Admin",
    href: "/admin",
    roles: [
      Role.ADMIN
    ],
  },

  {
    title: "Doctors",
    href: "/doctor",
    roles: [Role.DOCTOR],
  },
  {
    title: "Patient",
    href: "/patient",
    roles: [Role.PATIENT],
  },
  {
    title: "Department Manager",
    href: "/department-manager",
    roles: [Role.DEPARTMENTMANAGER],
  },
  {
    title: "Cashier",
    href: "/cashier",
    roles: [Role.CASHIER],
  }
];