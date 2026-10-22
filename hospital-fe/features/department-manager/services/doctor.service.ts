import { api } from "@/lib/axios";
import { ApiResponse } from "@/components/types/ApiResponse";
import {
  DoctorCreateInput,
  DoctorDetail,
  DoctorListItem,
  DoctorResponse,
  DoctorUpdateInput,
} from "@/features/department-manager/types/doctor";
import { mapToDoctorDetail, mapToListItem } from "../utils/doctor-mappers";

/**
 * Doctor API client for the department manager workspace.
 *
 * The backend derives the department scope from the caller's JWT, so this
 * client never sends a department id: a department manager always reads and
 * writes doctors of its own department.
 */
export const departmentDoctorService = {
  async getDoctors(): Promise<DoctorListItem[]> {
    const res = await api.get<ApiResponse<DoctorResponse[]>>("/doctors");
    return (res.data.data ?? []).map(mapToListItem);
  },

  async getDoctorById(id: string): Promise<DoctorDetail> {
    const res = await api.get<ApiResponse<DoctorResponse>>(`/doctors/${id.trim()}`);
    if (!res.data?.data) {
      throw new Error("KhÃ´ng cÃ³ dá»¯ liá»‡u bÃ¡c sÄ© trong pháº£n há»“i tá»« mÃ¡y chá»§");
    }
    return mapToDoctorDetail(res.data.data);
  },

  async createDoctor(input: DoctorCreateInput): Promise<void> {
    const formData = new FormData();
    formData.append("fullName", input.fullName.trim());
    formData.append("email", input.email.trim());
    formData.append("phone", input.phone.trim());

    const formattedDob = input.dateOfBirth.includes("T")
      ? input.dateOfBirth
      : `${input.dateOfBirth}T00:00:00`;
    formData.append("dateOfBirth", formattedDob);

    formData.append("gender", input.gender);
    formData.append("address", input.address.trim());
    formData.append("specialty", input.specialty.trim());
    formData.append("licenseNumber", input.licenseNumber.trim());
    formData.append("experienceYears", String(input.experienceYears));
    formData.append("monthlyTargetHours", String(input.monthlyTargetHours));
    formData.append("departmentId", input.departmentId.trim());
    formData.append("avatar", input.avatar);

    await api.post<ApiResponse<void>>("/doctors", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  async updateDoctor(doctorId: string, input: DoctorUpdateInput): Promise<DoctorResponse> {
    const formData = new FormData();
    formData.append("fullName", input.fullName.trim());
    formData.append("phone", input.phone.trim());

    const formattedDob = input.dateOfBirth.includes("T")
      ? input.dateOfBirth
      : `${input.dateOfBirth}T00:00:00`;
    formData.append("dateOfBirth", formattedDob);

    formData.append("gender", input.gender);
    formData.append("address", input.address.trim());
    formData.append("specialty", input.specialty.trim());
    formData.append("licenseNumber", input.licenseNumber.trim());
    formData.append("experienceYears", String(input.experienceYears));
    formData.append("monthlyTargetHours", String(input.monthlyTargetHours));
    formData.append("departmentId", input.departmentId.trim());

    if (input.avatar instanceof File) {
      formData.append("avatar", input.avatar);
    }

    const res = await api.put<ApiResponse<DoctorResponse>>(
      `/doctors/${doctorId.trim()}`,
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    );

    if (!res.data?.data) {
      throw new Error("KhÃ´ng nháº­n Ä‘Æ°á»£c dá»¯ liá»‡u pháº£n há»“i tá»« mÃ¡y chá»§ sau khi cáº­p nháº­t");
    }
    return res.data.data;
  },

  async deactivateDoctor(doctorId: string): Promise<void> {
    await api.delete<ApiResponse<void>>(`/doctors/${doctorId.trim()}`);
  },

  async activateDoctor(doctorId: string): Promise<void> {
    await api.patch<ApiResponse<void>>(`/doctors/${doctorId.trim()}/activate`);
  },
};
