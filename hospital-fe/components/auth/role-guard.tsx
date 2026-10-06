"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { useCurrentUser } from "@/features/auth/hooks/use-current-user";
import { Role } from "@/features/auth/types/auth";

interface RoleGuardProps {
  allowedRoles: Role[];
  children: React.ReactNode;
}

export function RoleGuard({
  allowedRoles,
  children,
}: RoleGuardProps) {
  const router = useRouter();

  const {
    data: user,
    isLoading,
  } = useCurrentUser();

  const hasPermission =
    user?.roles.some((role) =>
      allowedRoles.includes(role)
    ) ?? false;

  useEffect(() => {
    if (!isLoading && user && !hasPermission) {
      router.replace("/forbidden");
    }
  }, [
    isLoading,
    user,
    hasPermission,
    router,
  ]);

  if (isLoading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Loading...
      </div>
    );
  }

  if (!hasPermission) {
    return null;
  }

  return <>{children}</>;
}