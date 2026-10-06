export enum Role {
  ADMIN = "ADMIN",
  DOCTOR = "DOCTOR",
  DEPARTMENTMANAGER = "DEPARTMENTMANAGER",
  CASHIER = "CASHIER",
  PATIENT = "PATIENT",
}
export interface User {
  id: string;
  email: string;
  fullName: string;
  roles: Role[];
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
    accessToken: string;
    refreshToken: string;
    roles: Role[];
}

export interface RefreshTokenResponse {
    accessToken: string;
    refreshToken: string;
    roles: Role[];
}