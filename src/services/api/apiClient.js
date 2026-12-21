/**
 * Canonical Axios HTTP Client Gateway
 * Enforces Double-Submit CSRF protection, multi-device tracing headers, and transparent token rotation.
 */

import axios from "axios";
import { API_BASE_URL, API_ENDPOINTS, API_TIMEOUTS, HTTP_STATUS } from "@/constants/apiConstants";
import { authStore } from "@/features/auth/store/authStore";
import { deviceStorage } from "@/services/storage/deviceStorage";
import { handleTokenRefresh } from "./refreshToken";
import { parseApiError } from "@/utils/errorHandler";
import { logger } from "@/utils/logger";

/**
 * Extracts the Double-Submit CSRF cookie value set by the backend.
 * Checks for __Host-XSRF-TOKEN (production) first, falling back to XSRF-TOKEN (development).
 * @returns {string|null}
 */
let inMemoryCsrfToken = null;

export function setCsrfToken(token) {
  if (token && typeof token === "string") {
    inMemoryCsrfToken = token;
  }
}

export function clearCsrfToken() {
  inMemoryCsrfToken = null;
}

export function getCsrfTokenFromCookie() {
  if (typeof document !== "undefined" && document.cookie) {
    const cookies = document.cookie.split("; ");
    const prodCookiePrefix = "__Host-XSRF-TOKEN=";
    const devCookiePrefix = "XSRF-TOKEN=";

    for (const cookie of cookies) {
      if (cookie.startsWith(prodCookiePrefix)) {
        return decodeURIComponent(cookie.slice(prodCookiePrefix.length));
      }
      if (cookie.startsWith(devCookiePrefix)) {
        return decodeURIComponent(cookie.slice(devCookiePrefix.length));
      }
    }
  }

  // Cross-origin fallback (Vercel frontend -> Render backend) where document.cookie cannot read backend cookies
  return inMemoryCsrfToken;
}

// Instantiate master Axios client
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUTS.DEFAULT,
  withCredentials: true, // Required for transmitting HTTP-only cookies and XSRF cookies
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

/**
 * Cold-boot bootstrap to acquire an initial CSRF token if no cookie exists
 * @returns {Promise<string|null>}
 */
export async function bootstrapCsrf() {
  const existingToken = getCsrfTokenFromCookie();
  if (existingToken) return existingToken;

  try {
    logger.debug("Security", "Acquiring initial CSRF token...");
    const res = await axios.get(`${API_BASE_URL}${API_ENDPOINTS.CSRF.GET_TOKEN}`, {
      withCredentials: true,
      headers: {
        "x-device-id": deviceStorage.getOrCreateDeviceId(),
      },
    });

    const token = res.data?.data?.csrfToken || res.data?.csrfToken || getCsrfTokenFromCookie();
    if (token) setCsrfToken(token);
    return token;
  } catch (error) {
    logger.error("Security", "Failed to bootstrap CSRF token", error);
    return null;
  }
}

// ==========================================
// REQUEST INTERCEPTOR PIPELINE
// ==========================================
apiClient.interceptors.request.use(
  async (config) => {
    // 0. Allow browser to set multipart/form-data boundary automatically for FormData uploads
    if (typeof FormData !== "undefined" && config.data instanceof FormData) {
      if (typeof config.headers?.delete === "function") {
        config.headers.delete("Content-Type");
      } else if (config.headers) {
        delete config.headers["Content-Type"];
      }
    }

    // 1. Multi-Device Tracking Headers (Enforced by requestContextMiddleware)
    config.headers["x-device-id"] = deviceStorage.getOrCreateDeviceId();
    config.headers["x-device-name"] = deviceStorage.getOrCreateDeviceName();

    // 2. In-Memory JWT Authentication
    const accessToken = authStore.getState().accessToken;
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }

    // 3. Double-Submit CSRF Verification for Mutating Requests
    const mutatingMethods = ["post", "put", "patch", "delete"];
    if (config.method && mutatingMethods.includes(config.method.toLowerCase())) {
      let csrfToken = getCsrfTokenFromCookie();

      // If missing on cold boot (or cross-origin Vercel -> Render return), bootstrap CSRF token first
      if (!csrfToken) {
        csrfToken = await bootstrapCsrf();
      }

      if (csrfToken) {
        config.headers["x-csrf-token"] = csrfToken;
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Fallback messages for bare HTTP errors when proxies (Nginx/Cloudflare) or servers drop connections without JSON
const STATUS_FALLBACK_MESSAGES = {
  [HTTP_STATUS.BAD_REQUEST]: "Invalid request. Please check your inputs.",
  [HTTP_STATUS.UNAUTHORIZED]: "Your session has expired. Please sign in again.",
  [HTTP_STATUS.FORBIDDEN]: "You do not have permission to execute this operation.",
  [HTTP_STATUS.NOT_FOUND]: "The requested resource was not found.",
  [HTTP_STATUS.CONFLICT]: "A conflict occurred with the current state of the resource.",
  [HTTP_STATUS.GONE]: "This link or message has expired and is no longer available.",
  [HTTP_STATUS.PAYLOAD_TOO_LARGE]: "The file you uploaded is too large.",
  [HTTP_STATUS.UNSUPPORTED_MEDIA_TYPE]: "This file format is not supported.",
  [HTTP_STATUS.UNPROCESSABLE_ENTITY]: "Validation failed on the submitted data.",
  [HTTP_STATUS.TOO_MANY_REQUESTS]: "Too many requests. Please slow down and try again.",
  [HTTP_STATUS.INTERNAL_SERVER_ERROR]: "An internal server error occurred. Please try again later.",
  [HTTP_STATUS.BAD_GATEWAY]: "The server is temporarily unreachable. Please try again shortly.",
  [HTTP_STATUS.SERVICE_UNAVAILABLE]: "SAMVOX is temporarily in maintenance mode. Please wait a moment.",
  [HTTP_STATUS.GATEWAY_TIMEOUT]: "The server took too long to respond. Please try again.",
};

// ==========================================
// RESPONSE INTERCEPTOR PIPELINE
// ==========================================
apiClient.interceptors.response.use(
  (response) => {
    // Backend responded — clear any transient offline/unreachable banner flags
    const storeState = authStore.getState();
    if (storeState.isClientOffline) storeState.setClientOffline(false);
    if (storeState.isServerUnreachable) storeState.setServerUnreachable(false);

    const payload =
      response.data &&
      typeof response.data === "object" &&
      "data" in response.data &&
      response.data.data !== null &&
      response.data.data !== undefined
        ? response.data.data
        : response.data;

    // Capture rotated csrfToken from login, verifyEmail, and refresh responses across origins
    if (payload && typeof payload === "object" && payload.csrfToken) {
      setCsrfToken(payload.csrfToken);
    }

    // Sync x-device-id with backend-authoritative session deviceId (fixes OAuth cookie vs localStorage mismatch)
    if (payload && typeof payload === "object" && payload.deviceId) {
      deviceStorage.setDeviceId(payload.deviceId);
    }

    return payload;
  },
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const errorCode = error.response?.data?.errorCode;

    // Detect system maintenance mode (SYS_001 or 503)
    if (status === HTTP_STATUS.SERVICE_UNAVAILABLE || errorCode === "SYS_001") {
      logger.warn("System", "Backend signaled maintenance mode.");
    }

    // Exclude authentication & logout endpoints from automatic token rotation
    const isAuthRequest =
      originalRequest?.url?.includes(API_ENDPOINTS.AUTH.LOGIN) ||
      originalRequest?.url?.includes(API_ENDPOINTS.AUTH.REFRESH_TOKEN) ||
      originalRequest?.url?.includes(API_ENDPOINTS.AUTH.REGISTER) ||
      originalRequest?.url?.includes(API_ENDPOINTS.AUTH.LOGOUT);

    // Only attempt silent refresh if the user has an active session/token or CSRF session cookie
    const { refreshToken, accessToken, isAuthenticated } = authStore.getState();
    const canAttemptRefresh = Boolean(
      refreshToken || accessToken || isAuthenticated || getCsrfTokenFromCookie()
    );

    // Handle 401 Unauthorized token expiration with automatic refresh
    if (
      status === HTTP_STATUS.UNAUTHORIZED &&
      !originalRequest?._retry &&
      !originalRequest?._skipAuthRefresh &&
      !isAuthRequest &&
      canAttemptRefresh
    ) {
      originalRequest._retry = true;
      try {
        return await handleTokenRefresh(error, apiClient);
      } catch (refreshError) {
        return Promise.reject(parseApiError(refreshError));
      }
    }

    // Synthesize a structured response envelope if reverse proxy/Nginx returns HTML or empty body
    if (status && !error.response?.data?.message) {
      const statusName =
        Object.keys(HTTP_STATUS).find((key) => HTTP_STATUS[key] === status) || `HTTP_${status}`;

      error.response = error.response || {};
      error.response.data = {
        success: false,
        statusCode: status,
        message: STATUS_FALLBACK_MESSAGES[status] || "An unexpected error occurred. Please try again.",
        errorCode: statusName,
      };
    }

    // Normalize error shape before bubbling to TanStack Query / UI callers
    const normalizedError = parseApiError(error);

    // Keep global connectivity state in sync across mid-session network/server drops
    const storeState = authStore.getState();
    if (normalizedError.code === "CLIENT_OFFLINE") {
      storeState.setClientOffline(true);
    } else if (normalizedError.code === "SERVICE_UNREACHABLE") {
      storeState.setServerUnreachable(true);
    } else if (status) {
      // Any HTTP status response proves the server is reachable
      if (storeState.isClientOffline) storeState.setClientOffline(false);
      if (storeState.isServerUnreachable) storeState.setServerUnreachable(false);
    }

    return Promise.reject(normalizedError);
  }
);