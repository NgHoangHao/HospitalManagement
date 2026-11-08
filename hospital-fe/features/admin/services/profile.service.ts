import { api } from "@/lib/axios";
import { ApiResponse } from "@/components/types/ApiResponse";
import {
  AdminProfile,
  UpdateAdminProfileInput,
} from "@/features/admin/types/profile";

/**
 * Admin profile data access.
 *
 * Uses the shared, role-agnostic user endpoints so an ADMIN can read and update
 * their own profile. Keeping the calls here means the profile page has no direct
 * dependency on axios or endpoint strings.
 */
export const profileService = {
  async getProfile(): Promise<AdminProfile> {
    const response = await api.get<ApiResponse<AdminProfile>>("/user/getme");
    return response.data.data;
  },

  async updateProfile(input: UpdateAdminProfileInput): Promise<AdminProfile> {
    const formData = new FormData();
    formData.append("fullName", input.fullName.trim());
    formData.append("phone", input.phone.trim());
    formData.append("dateOfBirth", `${input.dateOfBirth}T00:00:00`);
    formData.append("gender", input.gender);
    formData.append("address", input.address.trim());

    if (input.avatar) {
      formData.append("avatar", input.avatar);
    }

    const response = await api.put<ApiResponse<AdminProfile>>(
      "/user/profile",
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    );

    return response.data.data;
  },
};
