export interface LoginCredentials {
  emailOrPhone: string;
  password: string;
  rememberMe: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: "admin" | "doctor" | "patient" | "cashier";
  avatar?: string;
}

export interface AuthResponse {
  success: boolean;
  message?: string;
  token?: string;
  user?: User;
}
