"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { ApiResponse } from "@/components/types/ApiResponse";
import {
  CURRENT_USER_QUERY_KEY,
  useCurrentUser,
} from "@/features/auth/hooks/use-current-user";
import { Role, User } from "@/features/auth/types/auth";
import { profileService } from "@/features/admin/services/profile.service";
import { AdminGender, AdminProfile } from "@/features/admin/types/profile";
import { useAuthStore } from "@/stores/auth-store";

/** Maps the BE profile response to the auth-store user shape. */
function toAuthUser(profile: AdminProfile): User {
  return {
    userId: profile.userId,
    fullName: profile.fullName ?? "",
    email: profile.email ?? "",
    phone: profile.phone ?? "",
    roles: profile.roles as Role[],
    dateOfBirth: profile.dateOfBirth ?? "",
    gender: profile.gender ?? "",
    address: profile.address ?? "",
    avatar: profile.avatar ?? undefined,
  };
}

/**
 * Admin profile state.
 *
 * Reuses the shared `/user/getme` cache used by AuthGuard, so opening the
 * profile page does not trigger a second identical request.
 */
export function useAdminProfile() {
  const query = useCurrentUser();
  const user = query.data?.data;

  const profile: AdminProfile | undefined = user
    ? {
        userId: user.userId,
        fullName: user.fullName ?? null,
        email: user.email ?? null,
        phone: user.phone ?? null,
        dateOfBirth: user.dateOfBirth ?? null,
        gender: (user.gender as AdminGender) || null,
        address: user.address ?? null,
        avatar: user.avatar ?? null,
        roles: user.roles ?? [],
      }
    : undefined;

  return { ...query, data: profile };
}

export function useUpdateAdminProfile() {
  const queryClient = useQueryClient();
  const setUser = useAuthStore((state) => state.setUser);

  return useMutation({
    mutationFn: profileService.updateProfile,
    onSuccess: (profile) => {
      // Keep the shared /user/getme cache and the header in sync immediately.
      queryClient.setQueryData<ApiResponse<User>>(
        CURRENT_USER_QUERY_KEY,
        (previous) =>
          previous ? { ...previous, data: toAuthUser(profile) } : previous
      );
      setUser(toAuthUser(profile));

      toast.success("Profile updated successfully.");
    },
    onError: (error: unknown) => {
      const message =
        (error as { response?: { data?: { message?: string } } })?.response
          ?.data?.message || "Failed to update profile.";
      toast.error(message);
    },
  });
}
