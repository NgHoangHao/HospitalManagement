import { api } from "@/lib/axios";

import {
  LoginRequest,
  AuthResponse as LoginResponse,
  User,
} from "../types/auth";
import { ApiResponse } from "@/components/types/ApiResponse";

export const authService = {
  async login(
    data: LoginRequest
  ): Promise<LoginResponse> {
    const response =
      await api.post<ApiResponse<LoginResponse>>(
        "/auth/login",
        data
      );

    return response.data.data;
  },

  async getCurrentUser(): Promise<User> {
    const response =
      await api.get<ApiResponse<User>>(
        "/auth/me"
      );

    return response.data.data;
  },

  async logout(): Promise<void> {
    await api.post("/auth/logout");
  },
};