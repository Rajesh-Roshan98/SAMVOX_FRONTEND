/**
 * Unified Backend Error Code Translator & Exception Normalizer
 * Bridges SAMVOX_BACKEND serialized error codes directly to user-facing UI messages.
 * 100% Backend-Driven: Uses the server's live `message` first, falling back to dictionary defaults.
 */

import { HTTP_STATUS } from "@/constants/apiConstants";

const ERROR_MESSAGES = Object.freeze({
  // Transport Failures (Server unreachable, offline, or timed out)
  CLIENT_OFFLINE: "You appear to be offline. Please check your internet connection.",
  SERVICE_UNREACHABLE: "Unable to reach the SAMVOX service. The server may be temporarily down.",
  REQUEST_TIMEOUT: "The server took too long to respond. Please try again.",

  // Baseline Safety Fallbacks (Used only if backend returns an errorCode without a message)
  INTERNAL_SERVER_ERROR: "An internal server error occurred. Please try again later.",
  MAINTENANCE_MODE_ACTIVE: "SAMVOX is currently in maintenance mode. Please wait a moment.",
  RATE_LIMIT_EXCEEDED: "You are making requests too quickly. Please slow down.",
  TOKEN_EXPIRED: "Your active session has expired. Please log in again.",
  TOKEN_INVALID: "Your authentication token is invalid.",
  SESSION_REVOKED: "This device session has been revoked.",
  INVALID_CREDENTIALS: "Invalid username/email or password.",
  UNAUTHORIZED_ACCESS: "You must be signed in to perform this action.",
  FORBIDDEN_ACTION: "You do not have permission to execute this operation.",
});

/**
 * Normalizes any error thrown by Axios, WebSocket, or local runtime
 * @param {any} error 
 * @returns {{ _isParsedApiError: boolean, message: string, code: string, status: number, validationErrors: Array<any>, requestId: string|null }}
 */
function parseApiError(error) {
  // Guard: Return immediately if already parsed
  if (error && typeof error === "object" && error._isParsedApiError) {
    return error;
  }

  // ==========================================
  // 1. TRANSPORT FAILURES & CLIENT RUNTIME ERRORS (No HTTP Response)
  // ==========================================
  if (!error?.response) {
    const isNetworkTransportError = Boolean(error?.isAxiosError || error?.request);

    // Local JS error (e.g., "No refresh token available") — NOT a dead backend server
    if (!isNetworkTransportError) {
      return {
        _isParsedApiError: true,
        message: error?.message || "Authentication required.",
        code: "CLIENT_AUTH_MISSING",
        status: HTTP_STATUS.UNAUTHORIZED,
        validationErrors: [],
        requestId: null,
      };
    }

    const isOffline = typeof navigator !== "undefined" && navigator.onLine === false;
    const isTimeout =
      error?.code === "ECONNABORTED" ||
      (typeof error?.message === "string" && error.message.toLowerCase().includes("timeout")) ||
      error?.name === "TimeoutError";

    let code = "SERVICE_UNREACHABLE";
    let message = ERROR_MESSAGES.SERVICE_UNREACHABLE;

    if (isOffline) {
      code = "CLIENT_OFFLINE";
      message = ERROR_MESSAGES.CLIENT_OFFLINE;
    } else if (isTimeout) {
      code = "REQUEST_TIMEOUT";
      message = ERROR_MESSAGES.REQUEST_TIMEOUT;
    }

    return {
      _isParsedApiError: true,
      message,
      code,
      status: 0,
      validationErrors: [],
      requestId: null,
    };
  }

  // ==========================================
  // 2. HTTP FAILURES (Backend Response Exists)
  // ==========================================
  const responseData = error.response?.data;
  const status = error.response?.status || HTTP_STATUS.INTERNAL_SERVER_ERROR;

  // Resolve status name directly from canonical HTTP_STATUS (e.g. 503 -> "SERVICE_UNAVAILABLE")
  const statusName =
    Object.keys(HTTP_STATUS).find((key) => HTTP_STATUS[key] === status) || "UNKNOWN_ERROR";

  const backendCode = responseData?.errorCode || responseData?.code || statusName;
  const requestId =
    responseData?.requestId ||
    error.response?.headers?.["x-request-id"] ||
    null;

  // Guard against leaking internal MongoDB/Mongoose exception strings or raw JavaScript crashes to users
  const isTechnicalError =
    typeof responseData?.message === "string" &&
    (responseData.message.includes("E11000") ||
      responseData.message.includes("ObjectId") ||
      responseData.message.includes("Cast to") ||
      responseData.message.includes("not a function") ||
      responseData.message.includes("Cannot read propert") ||
      responseData.message.includes("ReferenceError") ||
      responseData.message.includes("SyntaxError") ||
      responseData.message.includes("TypeError"));

  // Priority: Live backend message (if user-safe) -> Code dictionary -> Generic error text
  const message =
    (!isTechnicalError && responseData?.message) ||
    ERROR_MESSAGES[backendCode] ||
    "An unexpected error occurred. Please try again later.";

  return {
    _isParsedApiError: true,
    message,
    code: backendCode,
    status,
    validationErrors: responseData?.errors || [],
    requestId,
  };
}

export { ERROR_MESSAGES, parseApiError };