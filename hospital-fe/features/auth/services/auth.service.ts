import { api } from "@/lib/axios";
import {
  AuthResponse,
  GoogleLoginRequest,
  LoginRequest,
  OTPRequest,
  User,
  RegisterPatientRequest,
  VerifyPatientOtpRequest,
  CitizenInfo,
  PatientRegisterRequest,
  VerifyForgotOtpRequest,
  ForgotPasswordRequest,
} from "../types/auth";
import { ApiResponse } from "@/components/types/ApiResponse";

export const authService = {
  login: async (login: LoginRequest): Promise<ApiResponse<User>> => {
    const response = await api.post("/auth/login", login);
    return response.data;
  },

  googleLogin: async (
    data: GoogleLoginRequest
  ): Promise<ApiResponse<AuthResponse>> => {
    const response = await api.post("/auth/google-login", data);
    return response.data;
  },

  verifyOTP: async (otpCheck: OTPRequest): Promise<ApiResponse<AuthResponse>> => {
    const response = await api.post("/auth/verify-otp", otpCheck);
    return response.data;
  },

  resendOTP: async (email: string): Promise<ApiResponse<null>> => {
    const response = await api.post("/auth/resend-otp", { email });
    return response.data;
  },

  getMe: async (): Promise<ApiResponse<User>> => {
    const response = await api.get("/user/getme");
    return response.data;
  },

  // Patient Registration API Flows
  registerPatient: async (
    data: RegisterPatientRequest
  ): Promise<ApiResponse<void>> => {
    const response = await api.post("/patients", data);
    return response.data;
  },

  verifyPatientOtp: async (
    data: VerifyPatientOtpRequest
  ): Promise<ApiResponse<void>> => {
    const response = await api.post("/patients/verify-otp", data);
    return response.data;
  },

  verifyCitizen: async (
    file: File | Blob
  ): Promise<ApiResponse<CitizenInfo>> => {
    const formData = new FormData();
    formData.append("idCardImage", file);
    const response = await api.post("/patients/verify-citizen", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  registerPatientAfterVerify: async (
    data: PatientRegisterRequest
  ): Promise<ApiResponse<void>> => {
    const response = await api.post("/patients/register", data);
    return response.data;
  },

  resendForgotOtp: async (email: string): Promise<ApiResponse<null>> => {
    const response = await api.post("/auth/resend-forgototp", { email });
    return response.data;
  },

  verifyForgotOtp: async (
    data: VerifyForgotOtpRequest
  ): Promise<ApiResponse<null>> => {
    const response = await api.post("/auth/verify-forgototp", data);
    return response.data;
  },

  forgotPassword: async (
    data: ForgotPasswordRequest
  ): Promise<ApiResponse<null>> => {
    const response = await api.post("/auth/forgot-password", data);
    return response.data;
  },

  logout: async (): Promise<ApiResponse<void>> => {
    const response = await api.post("/auth/logout");
    return response.data;
  },
};