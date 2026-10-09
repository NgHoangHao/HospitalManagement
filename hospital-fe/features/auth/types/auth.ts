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