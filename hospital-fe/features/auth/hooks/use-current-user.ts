"use client";

import { useQuery } from "@tanstack/react-query";

import { tokenManager } from "@/lib/token-manager";
import { authService } from "../services/auth.service";

export const CURRENT_USER_QUERY_KEY = [
  "current-user",
];

export function useCurrentUser() {
  return useQuery({
    queryKey: CURRENT_USER_QUERY_KEY,

    queryFn: authService.getCurrentUser,

    enabled: tokenManager.hasAccessToken() && tokenManager.hasRefreshToken(),

    staleTime: 5 * 60 * 1000,

    retry: false,
  });
}