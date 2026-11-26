"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";

import { useCurrentUser } from "@/features/auth/hooks/use-current-user";
import { tokenManager } from "@/lib/token-manager";
import { useAuthStore } from "@/stores/auth-store";

interface AuthGuardProps {
  children: React.ReactNode;
}

const emptySubscribe = () => () => {};

export function AuthGuard({
  children,
}: AuthGuardProps) {
  const router = useRouter();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const setUser = useAuthStore((state) => state.setUser);
  const setAuthenticated = useAuthStore((state) => state.setAuthenticated);

  const {
    data: user,
    isPending,
    isFetching,
    isError,
  } = useCurrentUser();

  useEffect(() => {
    if (!mounted) return;

    if (!tokenManager.hasAccessToken() || !tokenManager.hasRefreshToken()) {
      router.replace("/login");
      return;
    }

    if (user?.data) {
      setUser(user.data);
      setAuthenticated(true);
      return;
    }

    if (!isPending && !isFetching && (isError || !user)) {
      router.replace("/login");
    }
  }, [
    mounted,
    isPending,
    isFetching,
    isError,
    user,
    router,
    setUser,
    setAuthenticated,
  ]);

  if (!mounted || isPending || (isFetching && !user) || !user?.data) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-t-transparent"></div>
      </div>
    );
  }

  return <>{children}</>;
}