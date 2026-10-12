import { RoleGuard } from "@/components/auth/role-guard";
import { Role } from "@/features/auth/types/auth";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // <RoleGuard
    //   allowedRoles={[Role.ADMIN]}
    // >
      <div>
        {children}
      </div>
    // </RoleGuard>
  );
}