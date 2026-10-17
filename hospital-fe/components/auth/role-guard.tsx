"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { Role } from "@/features/auth/types/auth";
import { useAuthStore } from "@/stores/auth-store";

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
    user,
    isAuthenticated,
  } = useAuthStore();

  const hasPermission =
    user?.roles.some((role) =>
      allowedRoles.includes(role)
    ) ?? false;

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace("/login");
    } else if (!hasPermission) {
      router.replace("/forbidden");
    }
  }, [
    isAuthenticated,
    user,
    hasPermission,
    router,
  ]);

  if (!user) {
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