export enum Role {
  ADMIN = "ADMIN",
  DEPARTMENTMANAGER = "DEPARTMENTMANAGER",
  DOCTOR = "DOCTOR",
  CASHIER = "CASHIER",
  PATIENT = "PATIENT",
}
export interface User {
  userId: string;
  fullName: string;
  email: string;
  phone: string;
  roles: Role[];
  dateOfBirth: string;
  gender: string;
  address: string;
  avatar?: string;
  /** Returned by /user/getme for a DEPARTMENTMANAGER account. */
  departmentId?: string | null;
  departmentName?: string | null;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface OTPRequest {
  email: string;
  otp: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  roles: Role[];
}

export interface RefreshTokenResponse {
  accessToken: string;
  refreshToken: string;
}

export interface RegisterPatientRequest {
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
}

export interface VerifyPatientOtpRequest {
  email: string;
  otp: string;
}

export interface CitizenInfo {
  fullName: string;
  citizenId: string;
  dateOfBirth: string;
  gender: "MALE" | "FEMALE" | "OTHER";
  address: string;
}

export interface PatientRegisterRequest {
  email: string;
  fullName: string;
  dateOfBirth: string;
  gender: "MALE" | "FEMALE" | "OTHER";
  address: string;
  citizenId: string;
}

export interface ResendForgotOtpRequest {
  email: string;
}

export interface VerifyForgotOtpRequest {
  email: string;
  otp: string;
}

export interface ForgotPasswordRequest {
  email: string;
  newPassword: string;
  confirmPassword: string;
}