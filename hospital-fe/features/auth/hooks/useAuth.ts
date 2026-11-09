import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { authService } from "../services/auth.service";
import { tokenManager } from "@/lib/token-manager";
import { toast } from "sonner";
import { useAuthStore } from "@/stores/auth-store";
import { useRouter } from "next/navigation";
import { getRoleHome } from "@/config/route";

export const CURRENT_USER_QUERY_KEY = [
    "current-user",
];

export function useLogin() {
    return useMutation({
        mutationFn: authService.login,
        onSuccess: (response) => {
            toast.success(response.message);
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || "Login failed");
        }
    })
}

export function useVerifyOTP() {
    const router = useRouter();
    const setUser = useAuthStore((state) => state.setUser)
    const setAuthenticated = useAuthStore((state) => state.setAuthenticated)
    return useMutation({
        mutationFn: authService.verifyOTP,
        onSuccess: async (response) => {
            tokenManager.setTokens(response.data.accessToken, response.data.refreshToken);
            try {
                const userResponse = await authService.getMe();
                const user = userResponse.data;
                setUser(user)
                setAuthenticated(true);
                toast.success(response.message || "Verify OTP success");
                router.replace(getRoleHome(user.roles))
                router.refresh();
            } catch (e: any) {
                toast.error(e.response?.data?.message || "Cannot get user info");
            }
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || "Verify OTP failed");
        }
    })
}

export function useGoogleLogin() {
    const router = useRouter();
    const setUser = useAuthStore((state) => state.setUser);
    const setAuthenticated = useAuthStore((state) => state.setAuthenticated);
    return useMutation({
        mutationFn: authService.googleLogin,
        onSuccess: async (response) => {
            tokenManager.setTokens(response.data.accessToken, response.data.refreshToken);
            try {
                const userResponse = await authService.getMe();
                const user = userResponse.data;
                setUser(user);
                setAuthenticated(true);
                toast.success(response.message || "Login successful");
                router.replace(getRoleHome(user.roles));
                router.refresh();
            } catch (e: any) {
                toast.error(e.response?.data?.message || "Cannot get user info");
            }
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || "Google login failed");
        },
    });
}

export function useResendOTP() {
    return useMutation({
        mutationFn: authService.resendOTP,
        onSuccess: (response) => {
            toast.success(response.message);
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || "Resend OTP failed");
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
        onError: (error: any) => {
            toast.error(error.response?.data?.message || "Failed to send OTP.");
        },
    });
}

export function useVerifyForgotOtp() {
    return useMutation({
        mutationFn: authService.verifyForgotOtp,
        onSuccess: (response) => {
            toast.success(response.message || "OTP verified successfully.");
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || "Failed to verify OTP.");
        },
    });
}

export function useForgotPassword() {
    return useMutation({
        mutationFn: authService.forgotPassword,
        onSuccess: (response) => {
            toast.success(response.message || "Password updated successfully!");
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || "Failed to update password.");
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
            router.push("/login");
            router.refresh();
        },
        onError: (error: any) => {
            tokenManager.clearTokens();
            reset();
            queryClient.clear();
            toast.error(error.response?.data?.message || "Logout completed");
            router.push("/login");
            router.refresh();
        },
    });
}