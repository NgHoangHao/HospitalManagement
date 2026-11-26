"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";

import { Role } from "@/features/auth/types/auth";
import { useCurrentUser } from "@/features/auth/hooks/use-current-user";
import { tokenManager } from "@/lib/token-manager";
import { useAuthStore } from "@/stores/auth-store";

interface RoleGuardProps {
  allowedRoles: Role[];
  children: React.ReactNode;
}

const emptySubscribe = () => () => {};

export function RoleGuard({
  allowedRoles,
  children,
}: RoleGuardProps) {
  const router = useRouter();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);

  const {
    user: storeUser,
    isAuthenticated,
  } = useAuthStore();
  const { data: meResponse, isPending, isFetching } = useCurrentUser();

  const user = meResponse?.data ?? storeUser;
  const hasTokens = mounted && tokenManager.hasAccessToken() && tokenManager.hasRefreshToken();
  const isResolvingUser = !mounted || (hasTokens && !meResponse?.data && (isPending || isFetching));
  const hasPermission =
    user?.roles?.some((role) =>
      allowedRoles.includes(role)
    ) ?? false;

  useEffect(() => {
    if (isResolvingUser) return;

    if (!hasTokens && !isAuthenticated) {
      router.replace("/login");
    } else if (user && !hasPermission) {
      router.replace("/forbidden");
    }
  }, [
    isResolvingUser,
    hasTokens,
    isAuthenticated,
    user,
    hasPermission,
    router,
  ]);

  if (isResolvingUser || !user) {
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