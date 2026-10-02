/**
 * Unified Backend Error Code Translator & Exception Normalizer
 * Bridges SAMVOX_BACKEND serialized error codes directly to user-facing UI messages.
 * 100% Backend-Driven: Uses the server's live `message` first, falling back to dictionary defaults.
 */

const ERROR_MESSAGES = Object.freeze({
  // Baseline Safety Fallbacks (Used only if backend returns an errorCode without a message)
  NETWORK_ERROR: "Unable to connect to the SAMVOX servers. Please check your network.",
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
 * @returns {{ message: string, code: string, status: number, validationErrors: Array<any>, requestId: string|null }}
 */
function parseApiError(error) {
  // 1. Network Failure / Offline / Host unreachable
  if (!error.response && error.request) {
    return {
      message: ERROR_MESSAGES.NETWORK_ERROR,
      code: "NETWORK_ERROR",
      status: 0,
      validationErrors: [],
      requestId: null,
    };
  }

  // 2. Structured Backend API Error Envelope
  const responseData = error.response?.data;
  const status = error.response?.status || 500;
  const backendCode = responseData?.errorCode || responseData?.code || "UNKNOWN_ERROR";
  const requestId =
    responseData?.requestId ||
    error.response?.headers?.["x-request-id"] ||
    null;

  // Guard against leaking internal MongoDB/Mongoose exception strings to users
  const isTechnicalDbError =
    typeof responseData?.message === "string" &&
    (responseData.message.includes("E11000") ||
      responseData.message.includes("ObjectId") ||
      responseData.message.includes("Cast to"));

  // 3. Priority: Live backend message (if user-safe) -> Code dictionary -> HTTP status -> Generic text
  const message =
    (!isTechnicalDbError && responseData?.message) ||
    ERROR_MESSAGES[backendCode] ||
    error.message ||
    "An unexpected error occurred. Please try again.";

  return {
    message,
    code: backendCode,
    status,
    validationErrors: responseData?.errors || [],
    requestId,
  };
}

export { ERROR_MESSAGES, parseApiError };