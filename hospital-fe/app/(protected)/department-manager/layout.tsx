import { RoleGuard } from "@/components/auth/role-guard";
import { Role } from "@/features/auth/types/auth";

export default function DepartmentManagerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleGuard
      allowedRoles={[Role.DEPARTMENTMANAGER]}
    >
      {children}
    </RoleGuard>
  );
}