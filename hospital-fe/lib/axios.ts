import axios, {
  AxiosError,
  InternalAxiosRequestConfig,
} from "axios";

import { tokenManager } from "./token-manager";
import { useAuthStore } from "@/stores/auth-store";
const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api/v1";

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
  if (typeof window !== "undefined" && window.location.pathname !== '/login') {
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
      originalRequest?.url?.includes("/auth/logout")
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    const refreshToken =
      tokenManager.getRefreshToken();

    if (!refreshToken) {
      clearSession()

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
        accessToken,
        refreshToken: newRefreshToken,
      } = response.data.data;

      tokenManager.setTokens(
        accessToken,
        newRefreshToken
      );

      notifyRefreshSuccess(
        accessToken
      );

      originalRequest.headers.Authorization =
        `Bearer ${accessToken}`;

      return api(originalRequest);
    } catch (refreshError) {
      clearSession();
      refreshSubscribers = [];

      if (typeof window !== "undefined") {
        window.location.href = "/login";
      }

      return Promise.reject(
        refreshError
      );
    } finally {
      isRefreshing = false;
    }
  }
);