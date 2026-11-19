"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { Role } from "@/features/auth/types/auth";
import { useCurrentUser } from "@/features/auth/hooks/use-current-user";
import { tokenManager } from "@/lib/token-manager";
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
    user: storeUser,
    isAuthenticated,
  } = useAuthStore();
  const { data: meResponse, isLoading } = useCurrentUser();

  const user = meResponse?.data ?? storeUser;
  const hasTokens = tokenManager.hasAccessToken() && tokenManager.hasRefreshToken();
  const hasPermission =
    user?.roles?.some((role) =>
      allowedRoles.includes(role)
    ) ?? false;

  useEffect(() => {
    if (isLoading) return;

    if (!hasTokens && !isAuthenticated) {
      router.replace("/login");
    } else if (user && !hasPermission) {
      router.replace("/forbidden");
    }
  }, [
    isLoading,
    hasTokens,
    isAuthenticated,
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