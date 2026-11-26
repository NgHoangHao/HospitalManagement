import axios, {
  AxiosError,
  InternalAxiosRequestConfig,
} from "axios";

import { queryClient } from "./query-client";
import { tokenManager } from "./token-manager";
import { useAuthStore } from "@/stores/auth-store";
const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api/v1";

const PUBLIC_AUTH_PREFIXES = [
  "/auth/login",
  "/auth/verify-otp",
  "/auth/google-login",
  "/auth/refresh-token",
  "/auth/resend-otp",
  "/auth/resend-set-password",
  "/auth/resend-forgototp",
  "/auth/verify-forgototp",
  "/auth/forgot-password",
  "/patients/register",
  "/patients/verify-otp",
  "/patients/verify-citizen",
];

function isPublicAuthRequest(config?: InternalAxiosRequestConfig): boolean {
  const rawUrl = config?.url;
  if (!rawUrl) return false;

  const path = rawUrl
    .replace(API_URL, "")
    .split("?")[0];

  if (PUBLIC_AUTH_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`))) {
    return true;
  }

  // POST /patients is public patient registration step 1
  if (path === "/patients" && config?.method?.toLowerCase() === "post") {
    return true;
  }

  return false;
}

export const api = axios.create({
  baseURL: API_URL,
  timeout: 20_000,
  headers: {
    "Content-Type": "application/json",
  },
});

const refreshClient = axios.create({
  baseURL: API_URL,
  timeout: 20_000,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    if (isPublicAuthRequest(config)) {
      return config;
    }

    const accessToken =
      tokenManager.getAccessToken();

    if (accessToken) {
      config.headers.Authorization =
        `Bearer ${accessToken}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

let isRefreshing = false;

let refreshSubscribers: Array<
  (accessToken: string) => void
> = [];

function subscribeTokenRefresh(
  callback: (accessToken: string) => void
) {
  refreshSubscribers.push(callback);
}

function notifyRefreshSuccess(
  accessToken: string
) {
  refreshSubscribers.forEach(
    (callback) => callback(accessToken)
  );

  refreshSubscribers = [];
}

function clearSession(): void {
  tokenManager.clearTokens();
  useAuthStore.getState().reset();
  queryClient.clear();
  if (typeof window !== "undefined" && window.location.pathname !== "/login") {
    const next = `${window.location.pathname}${window.location.search}`;
    window.location.assign(`/login?next=${encodeURIComponent(next)}`);
  }
}

api.interceptors.response.use(
  (response) => response,

  async (error: AxiosError) => {
    const originalRequest =
      error.config as InternalAxiosRequestConfig & {
        _retry?: boolean;
      };

    if (
      error.response?.status !== 401 ||
      originalRequest?._retry ||
      isPublicAuthRequest(originalRequest) ||
      originalRequest?.url?.includes("/auth/logout")
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    const refreshToken =
      tokenManager.getRefreshToken();

    if (!refreshToken) {
      clearSession();

      return Promise.reject(error);
    }

    if (isRefreshing) {
      return new Promise((resolve) => {
        subscribeTokenRefresh(
          (newAccessToken) => {
            originalRequest.headers.Authorization =
              `Bearer ${newAccessToken}`;

            resolve(
              api(originalRequest)
            );
          }
        );
      });
    }

    isRefreshing = true;

    try {
      const response =
        await refreshClient.post(
          "/auth/refresh-token",
          {
            refreshToken,
          }
        );

      const {
        accessToken
      } = response.data.data;

      tokenManager.setAccessToken(
        accessToken
      );

      notifyRefreshSuccess(
        accessToken
      );

      originalRequest.headers.Authorization =
        `Bearer ${accessToken}`;

      return api(originalRequest);
    } catch (refreshError) {
      refreshSubscribers = [];
      clearSession();

      return Promise.reject(
        refreshError
      );
    } finally {
      isRefreshing = false;
    }
  }
);