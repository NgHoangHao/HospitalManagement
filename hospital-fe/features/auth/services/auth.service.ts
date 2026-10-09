import { api } from "@/lib/axios";
import { AuthResponse, LoginRequest, OTPRequest, User } from "../types/auth";
import { ApiResponse } from "@/components/types/ApiResponse";

export const authService = {
  login: async (login: LoginRequest): Promise<ApiResponse<User>> => {
    const response = await api.post("/auth/login",
      login
    );
    return response.data;
  },

  verifyOTP: async (otpCheck: OTPRequest): Promise<ApiResponse<AuthResponse>> => {
    const response = await api.post("/auth/verify-otp",
      otpCheck
    );
    return response.data;
  },

  resendOTP: async (email: string): Promise<ApiResponse<null>> => {
    const response = await api.post("/auth/resend-otp",
      { email }
    );
    return response.data;
  },

  getMe: async (): Promise<ApiResponse<User>> => {
    const response = await api.get("/user/getme");
    return response.data;
  }
}