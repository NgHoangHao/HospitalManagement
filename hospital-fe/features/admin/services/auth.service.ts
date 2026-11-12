import { LoginCredentials, AuthResponse } from "@/features/admin/types/auth";
import { authService as realAuthService } from "@/features/auth/services/auth.service";

export const authService = {
  /** Delegates login to the real auth service. */
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      const res = await realAuthService.login({
        email: credentials.emailOrPhone,
        password: credentials.password,
      });
      return {
        success: true,
        message: res.message,
      };
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Invalid credentials.";
      return {
        success: false,
        message: msg,
      };
    }
  },

  async logout(): Promise<void> {
    await realAuthService.logout();
  },
};
