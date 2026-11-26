import { Role } from "@/auth/types/auth";

const ROLE_HOME: Record<Role, string> = {
  [Role.ADMIN]: "/admin",
  [Role.CASHIER]: "/cashier",
  [Role.DEPARTMENTMANAGER]: "/department-manager",
  [Role.DOCTOR]: "/doctor",
  [Role.PATIENT]: "/patient/dashboard",
};

export function getRoleHome(roles: Role[]): string {
  // Define a deterministic priority if a user has multiple roles.
  const priority: Role[] = [
    Role.ADMIN,
    Role.DEPARTMENTMANAGER,
    Role.DOCTOR,
    Role.CASHIER,
    Role.PATIENT,
  ];

  const role = priority.find((candidate) => roles.includes(candidate));
  return role ? ROLE_HOME[role] : "/forbidden";
}
