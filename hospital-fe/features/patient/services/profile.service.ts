import { api } from "@/lib/axios";
import { ApiResponse } from "@/components/types/ApiResponse";
import { PatientMeResponse, PatientProfile } from "../types/profile";
import { mockPatientProfile } from "../data/mockData";
import { delay, getFromStorage, saveToStorage, STORAGE_KEYS } from "./storage";

export const profileService = {
  async getMe(): Promise<PatientMeResponse> {
    const res = await api.get<ApiResponse<PatientMeResponse>>("/user/getme");
    return res.data.data;
  },

  async updateProfile(formData: FormData): Promise<PatientMeResponse> {
    const res = await api.put<ApiResponse<PatientMeResponse>>(
      "/user/profile",
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    );
    return res.data.data;
  },

  async getProfile(): Promise<PatientProfile> {
    await delay(150);
    return getFromStorage(STORAGE_KEYS.PROFILE, mockPatientProfile);
  },

  async updateMockProfile(
    data: Partial<PatientProfile>
  ): Promise<PatientProfile> {
    await delay(200);
    const current = getFromStorage(STORAGE_KEYS.PROFILE, mockPatientProfile);
    const updated = { ...current, ...data };
    saveToStorage(STORAGE_KEYS.PROFILE, updated);
    return updated;
  },
};
