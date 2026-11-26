import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { authService } from "../services/auth.service";
import { tokenManager } from "@/lib/token-manager";
import { toast } from "sonner";
import { useAuthStore } from "@/stores/auth-store";
import { useRouter } from "next/navigation";
import { getRoleHome } from "@/config/route";
import { CURRENT_USER_QUERY_KEY } from "./use-current-user";

export { CURRENT_USER_QUERY_KEY };

function getErrorMessage(error: unknown, fallback: string): string {
    if (error instanceof AxiosError) {
        const msg = (error.response?.data as { message?: string } | undefined)?.message;
        if (msg) return msg;
    }
    return fallback;
}

export function useLogin() {
    return useMutation({
        mutationFn: authService.login,
        onSuccess: (response) => {
            toast.success(response.message);
        },
        onError: (error: unknown) => {
            toast.error(getErrorMessage(error, "Login failed"));
        }
    })
}

export function useVerifyOTP() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const setUser = useAuthStore((state) => state.setUser)
    const setAuthenticated = useAuthStore((state) => state.setAuthenticated)
    return useMutation({
        mutationFn: authService.verifyOTP,
        onSuccess: async (response) => {
            tokenManager.setTokens(response.data.accessToken, response.data.refreshToken);
            try {
                const userResponse = await authService.getMe();
                const user = userResponse.data;
                queryClient.setQueryData(CURRENT_USER_QUERY_KEY, userResponse);
                setUser(user)
                setAuthenticated(true);
                toast.success(response.message || "Verify OTP success");
                router.replace(getRoleHome(user.roles));
            } catch (e: unknown) {
                toast.error(getErrorMessage(e, "Cannot get user info"));
            }
        },
        onError: (error: unknown) => {
            toast.error(getErrorMessage(error, "Verify OTP failed"));
        }
    })
}

export function useGoogleLogin() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const setUser = useAuthStore((state) => state.setUser);
    const setAuthenticated = useAuthStore((state) => state.setAuthenticated);
    return useMutation({
        mutationFn: authService.googleLogin,
        onSuccess: async (response) => {
            tokenManager.setTokens(response.data.accessToken, response.data.refreshToken);
            try {
                const userResponse = await authService.getMe();
                const user = userResponse.data;
                queryClient.setQueryData(CURRENT_USER_QUERY_KEY, userResponse);
                setUser(user);
                setAuthenticated(true);
                toast.success(response.message || "Login successful");
                router.replace(getRoleHome(user.roles));
            } catch (e: unknown) {
                toast.error(getErrorMessage(e, "Cannot get user info"));
            }
        },
        onError: (error: unknown) => {
            toast.error(getErrorMessage(error, "Google login failed"));
        },
    });
}

export function useResendOTP() {
    return useMutation({
        mutationFn: authService.resendOTP,
        onSuccess: (response) => {
            toast.success(response.message);
        },
        onError: (error: unknown) => {
            toast.error(getErrorMessage(error, "Resend OTP failed"));
        }
    })
}

export function useGetMe() {
    return useQuery({
        queryKey: CURRENT_USER_QUERY_KEY,

        queryFn: authService.getMe,

        enabled: tokenManager.hasAccessToken() && tokenManager.hasRefreshToken(),

        staleTime: 5 * 60 * 1000,
        retry: false,
    });
}

export function useResendForgotOtp() {
    return useMutation({
        mutationFn: (email: string) => authService.resendForgotOtp(email),
        onSuccess: (response) => {
            toast.success(response.message || "OTP has been sent to your email.");
        },
        onError: (error: unknown) => {
            toast.error(getErrorMessage(error, "Failed to send OTP."));
        },
    });
}

export function useVerifyForgotOtp() {
    return useMutation({
        mutationFn: authService.verifyForgotOtp,
        onSuccess: (response) => {
            toast.success(response.message || "OTP verified successfully.");
        },
        onError: (error: unknown) => {
            toast.error(getErrorMessage(error, "Failed to verify OTP."));
        },
    });
}

export function useForgotPassword() {
    return useMutation({
        mutationFn: authService.forgotPassword,
        onSuccess: (response) => {
            toast.success(response.message || "Password updated successfully!");
        },
        onError: (error: unknown) => {
            toast.error(getErrorMessage(error, "Failed to update password."));
        },
    });
}

export function useLogout() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const reset = useAuthStore((state) => state.reset);

    return useMutation({
        mutationFn: authService.logout,
        onSuccess: (response) => {
            tokenManager.clearTokens();
            reset();
            queryClient.clear();
            toast.success(response?.message || "Logout successful");
            router.replace("/login");
        },
        onError: (error: unknown) => {
            tokenManager.clearTokens();
            reset();
            queryClient.clear();
            toast.error(getErrorMessage(error, "Logout completed"));
            router.replace("/login");
        },
    });
}