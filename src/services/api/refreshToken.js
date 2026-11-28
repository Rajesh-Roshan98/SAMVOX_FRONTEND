/**
 * Mutex-Locked Token Refresh & Request Queue Coordinator
 * Prevents concurrent refresh bursts that trigger backend AUTH_014 (Token Family Theft Detection).
 */

import axios from "axios";
import { API_BASE_URL, API_ENDPOINTS } from "@/constants/apiConstants";
import { authStore } from "@/features/auth/store/authStore";
import { queryClient } from "@/app/providers/QueryProvider";
import { deviceStorage } from "@/services/storage/deviceStorage";
import { getCsrfTokenFromCookie } from "@/services/api/apiClient";
import { socketClient } from "@/services/socket/socketClient";
import { logger } from "@/utils/logger";

// Concurrency lock and pending request queue
let isRefreshing = false;
let failedQueue = [];

/**
 * Resolves or rejects all pending requests queued during an active refresh cycle
 * @param {Error|null} error
 * @param {string|null} token
 */
const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

/**
 * Intercepts 401 Unauthorized responses, synchronizes token rotation, and replays failed requests.
 * @param {import("axios").AxiosError} error - The original failed Axios error
 * @param {import("axios").AxiosInstance} client - The canonical apiClient instance
 * @returns {Promise<any>}
 */
export async function handleTokenRefresh(error, client) {
  const originalRequest = error.config;

  // Prevent infinite loops if the refresh request itself fails with 401
  if (originalRequest.url?.includes(API_ENDPOINTS.AUTH.REFRESH_TOKEN)) {
    authStore.getState().logout();
    queryClient.clear();
    return Promise.reject(error);
  }

  // If another request is currently refreshing the token, enqueue this request
  if (isRefreshing) {
    return new Promise((resolve, reject) => {
      failedQueue.push({ resolve, reject });
    })
      .then((token) => {
        originalRequest.headers.Authorization = `Bearer ${token}`;
        return client(originalRequest);
      })
      .catch((err) => Promise.reject(err));
  }

  originalRequest._retry = true;
  isRefreshing = true;

  try {
    const { refreshToken } = authStore.getState();
    const deviceId = deviceStorage.getOrCreateDeviceId();

    // If no refresh token exists in memory, evict session immediately
    if (!refreshToken) {
      throw new Error("No refresh token available");
    }

    logger.debug("Auth", "Attempting silent token refresh...");

    const csrfToken = getCsrfTokenFromCookie(); // 👈 Read active CSRF token

    // Isolated raw Axios call to bypass client interceptor loops
    const response = await axios.post(
      `${API_BASE_URL}${API_ENDPOINTS.AUTH.REFRESH_TOKEN}`,
      {
        refreshToken,
        deviceId,
      },
      {
        withCredentials: true,
        headers: {
          "Content-Type": "application/json",
          "x-device-id": deviceId,
          "x-device-name": deviceStorage.getOrCreateDeviceName(),
          ...(csrfToken && { "x-csrf-token": csrfToken }), // 👈 Attach CSRF header
        },
      }
    );

    // Backend responds with: { success: true, data: { accessToken, refreshToken, user, ... } }
    const refreshData = response.data?.data || response.data;
    const newAccessToken = refreshData.accessToken;
    const newRefreshToken = refreshData.refreshToken || refreshToken;

    if (!newAccessToken) {
      throw new Error("Malformed refresh payload: missing accessToken");
    }

    // Update in-memory auth store with fresh tokens
    authStore.getState().setTokens(newAccessToken, newRefreshToken);
    if (refreshData.user) {
      authStore.getState().setUser(refreshData.user);
    }

    // Sync rotated JWT directly into active WebSocket handshake
    socketClient.updateAuthToken(newAccessToken);

    // Attach new token to the original request and re-run queued requests
    originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
    processQueue(null, newAccessToken);

    return client(originalRequest);
  } catch (refreshError) {
    const errorStatus = refreshError.response?.status;
    const errorCode = refreshError.response?.data?.errorCode;

    if (refreshError.message === "No refresh token available") {
      logger.debug("Auth", "Skipped token refresh: no active refresh token.");
    } else {
      logger.error("Auth", "Token refresh pipeline failed", refreshError, {
        status: errorStatus,
        code: errorCode,
      });
    }

    // Notify all queued callers of the failure
    processQueue(refreshError, null);

    // Wipe store, purge cached queries, and clear session
    authStore.getState().logout();
    queryClient.clear();

    return Promise.reject(refreshError);
  } finally {
    isRefreshing = false;
  }
}