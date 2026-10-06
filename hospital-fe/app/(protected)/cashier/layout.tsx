import { RoleGuard } from "@/components/auth/role-guard";
import { Role } from "@/features/auth/types/auth";

export default function CashierLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleGuard
      allowedRoles={[Role.CASHIER]}
    >
      {children}
    </RoleGuard>
  );
}