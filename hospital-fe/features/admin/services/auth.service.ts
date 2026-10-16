import { LoginCredentials, AuthResponse } from "@/features/admin/types/auth";
import { authService as realAuthService } from "@/features/auth/services/auth.service";

export const authService = {
  /**
   * Authenticate user with credentials.
   * Ready to be connected to Spring Boot auth API endpoints.
   */
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    // Simulated async authentication call
    return new Promise((resolve) => {
      setTimeout(() => {
        if (
          credentials.emailOrPhone.trim() !== "" &&
          credentials.password.length >= 4
        ) {
          resolve({
            success: true,
            token: "mock-jwt-token-12345",
            user: {
              id: "usr-001",
              name: "James Curtis",
              email: credentials.emailOrPhone,
              role: "admin",
            },
          });
        } else {
          resolve({
            success: false,
            message: "Invalid email/phone or password.",
          });
        }
      }, 800);
    });
  },

  async logout(): Promise<void> {
    await realAuthService.logout();
  },
};
