"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { useCurrentUser } from "@/features/auth/hooks/use-current-user";
import { tokenManager } from "@/lib/token-manager";

interface AuthGuardProps {
  children: React.ReactNode;
}

export function AuthGuard({
  children,
}: AuthGuardProps) {
  const router = useRouter();

  const {
    data: user,
    isLoading,
    isError,
  } = useCurrentUser();

  useEffect(() => {
    if (!tokenManager.hasAccessToken() || !tokenManager.hasRefreshToken()) {
      router.replace("/login");
      return;
    }

    if (!isLoading && (isError || !user)) {
      router.replace("/login");
    }
  }, [
    isLoading,
    isError,
    user,
    router,
  ]);

  if (isLoading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-t-transparent"></div>
      </div>
    );
  }

  return <>{children}</>;
}