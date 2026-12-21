/**
 * Unified Backend Error Code Translator & Exception Normalizer
 * Maps SAMVOX_BACKEND serialized error codes to localized frontend i18n messages,
 * falling back to HTTP-status copy and generic safety nets so internal errors never leak.
 */

import { HTTP_STATUS } from "@/constants/apiConstants";
import i18n from "@/i18n";

// Explicit allowlist of serialized backend error codes whose live message is user-safe
export const SAFE_BACKEND_MESSAGE_CODES = new Set([]);

const ERROR_CODE_TO_I18N_KEY = Object.freeze({
  // Transport
  CLIENT_OFFLINE: "toast.errors.offline",
  SERVICE_UNREACHABLE: "toast.errors.serviceUnavailable",
  REQUEST_TIMEOUT: "toast.errors.timeout",
  CLIENT_AUTH_MISSING: "toast.errors.sessionExpired",

  // System & Rate Limits (serialized values from backend errorCodes.js)
  INTERNAL_SERVER_ERROR: "toast.errors.serverError",
  MAINTENANCE_MODE_ACTIVE: "toast.errors.maintenance",
  RATE_LIMIT_EXCEEDED: "toast.errors.rateLimited",
  INVALID_ID_FORMAT: "toast.errors.notFound",
  DUPLICATE_RESOURCE: "toast.errors.duplicateResource",
  DATABASE_VALIDATION_ERROR: "toast.errors.validationFailed",
  INVALID_PAYLOAD: "toast.errors.validationFailed",
  FEATURE_DISABLED: "toast.errors.featureDisabled",

  // Auth & Security
  TOKEN_EXPIRED: "toast.errors.sessionExpired",
  TOKEN_INVALID: "toast.errors.sessionExpired",
  SESSION_REVOKED: "toast.errors.sessionRevoked",
  ACCOUNT_LOCKED: "toast.errors.accountLocked",
  PASSWORD_REQUIRED_FOR_DELETION: "toast.errors.passwordRequired",
  INVALID_PASSWORD_CONFIRMATION: "toast.errors.currentPasswordIncorrect",
  INVALID_CREDENTIALS: "toast.errors.invalidCredentials",
  EMAIL_NOT_VERIFIED: "toast.errors.emailNotVerified",
  OTP_INVALID: "toast.errors.invalidOtp",
  OTP_EXPIRED: "toast.errors.invalidOtp",
  OTP_MAX_ATTEMPTS_EXCEEDED: "toast.errors.tooManyOtpAttempts",
  OTP_RESEND_COOLDOWN: "toast.errors.rateLimited",
  REFRESH_TOKEN_INVALID: "toast.errors.sessionExpired",
  REFRESH_TOKEN_REUSED: "toast.errors.sessionRevoked",
  UNAUTHORIZED_ACCESS: "toast.errors.unauthorized",
  FORBIDDEN_ACTION: "toast.errors.forbidden",
  INVALID_TWO_FACTOR_CODE: "toast.errors.invalidTwoFactorCode",
  OAUTH_AUTHENTICATION_FAILED: "toast.errors.oauthFailed",
  MAGIC_LINK_EXPIRED: "toast.errors.resetLinkExpired",
  EMAIL_ALREADY_VERIFIED: "toast.errors.emailAlreadyVerified",
  INVALID_OLD_PASSWORD: "toast.errors.currentPasswordIncorrect",
  SAME_PASSWORD_ERROR: "toast.errors.newPasswordSame",
  ACCOUNT_DISABLED: "toast.errors.accountSuspended",
  ACCOUNT_DELETION_PENDING: "toast.errors.accountDeletionPending",

  // Sessions
  SESSION_NOT_FOUND: "toast.errors.sessionNotFound",
  SESSION_ACCESS_DENIED: "toast.errors.forbidden",
  CURRENT_SESSION_REVOKE_ERROR: "toast.errors.cannotRevokeCurrentSession",
  MAX_SESSIONS_REACHED: "toast.errors.maxSessionsReached",

  // Users & Profile
  USER_NOT_FOUND: "toast.errors.invalidCredentials",
  EMAIL_ALREADY_EXISTS: "toast.errors.emailAlreadyExists",
  USERNAME_ALREADY_TAKEN: "toast.errors.usernameTaken",
  CANNOT_BLOCK_SELF: "toast.errors.cannotBlockSelf",
  CANNOT_MUTE_SELF: "toast.errors.cannotMuteSelf",
  USER_ALREADY_BLOCKED: "toast.errors.alreadyBlocked",
  USER_NOT_BLOCKED: "toast.errors.notBlocked",
  USER_ALREADY_MUTED: "toast.errors.alreadyMuted",
  USER_NOT_MUTED: "toast.errors.notMuted",
  USER_BLOCKED_YOU: "toast.errors.privacyRestricted",
  PRIVACY_RESTRICTED: "toast.errors.privacyRestricted",
  PROFILE_NOT_FOUND: "toast.errors.notFound",
  INVALID_PROFILE_DATA: "toast.errors.validationFailed",

  // Settings
  INVALID_SETTINGS: "toast.errors.validationFailed",
  UNAUTHORIZED_SETTINGS_UPDATE: "toast.errors.forbidden",
  DATA_EXPORT_RATE_LIMITED: "toast.errors.exportRateLimited",
  DATA_EXPORT_IN_PROGRESS: "toast.errors.exportInProgress",
  SETTINGS_FEATURE_DISABLED: "toast.errors.featureDisabled",

  // Messages & Chats
  MESSAGE_NOT_FOUND: "toast.errors.messageNotFound",
  UNAUTHORIZED_CHAT_ACCESS: "toast.errors.chatForbidden",
  UNAUTHORIZED_MODIFICATION: "toast.errors.forbidden",
  MESSAGE_ALREADY_DELETED: "toast.errors.messageDeleted",
  EDIT_WINDOW_EXPIRED: "toast.errors.editWindowExpired",
  PIN_LIMIT_REACHED: "toast.errors.pinLimitReached",
  ALREADY_PINNED: "toast.errors.alreadyPinned",
  INVALID_SEARCH_QUERY: "toast.errors.invalidSearchQuery",
  MESSAGE_EXPIRED: "toast.errors.messageExpired",
  CHAT_NOT_FOUND: "toast.errors.chatNotFound",
  CHAT_ACCESS_DENIED: "toast.errors.chatForbidden",
  CHAT_BLOCKED: "toast.errors.privacyRestricted",
  CHAT_PIN_LIMIT_REACHED: "toast.errors.pinLimitReached",
  CHAT_LOCKED: "toast.errors.chatLocked",

  // Groups
  GROUP_NOT_FOUND: "toast.errors.groupNotFound",
  GROUP_FULL: "toast.errors.groupFull",
  ALREADY_MEMBER: "toast.errors.alreadyGroupMember",
  NOT_A_MEMBER: "toast.errors.notGroupMember",
  JOIN_REQUEST_PENDING: "toast.errors.joinRequestExists",
  INVITE_INVALID: "toast.errors.inviteInvalid",
  INVITE_EXPIRED: "toast.errors.inviteExpired",
  INSUFFICIENT_GROUP_PERMISSIONS: "toast.errors.groupAdminOnly",
  CANNOT_REMOVE_CREATOR: "toast.errors.cannotRemoveCreator",
  CANNOT_LEAVE_AS_CREATOR: "toast.errors.cannotLeaveAsCreator",
  USER_ALREADY_ADMIN: "toast.errors.alreadyAdmin",
  USER_NOT_ADMIN: "toast.errors.notAdmin",
  CANNOT_DEMOTE_CREATOR: "toast.errors.cannotDemoteCreator",
  GROUP_ARCHIVED: "toast.errors.groupArchived",
  JOIN_NOT_ALLOWED: "toast.errors.joinNotAllowed",
  INVITE_REVOKED: "toast.errors.inviteRevoked",
  INVITE_EXHAUSTED: "toast.errors.inviteExhausted",
  USER_BLOCKED_OR_SUSPENDED: "toast.errors.userBlockedOrSuspended",

  // Files & Uploads
  FILE_TOO_LARGE: "toast.errors.fileTooLarge",
  UNSUPPORTED_FILE_TYPE: "toast.errors.unsupportedFileType",
  FILE_MISSING: "toast.errors.fileMissing",
  UPLOAD_FAILED: "toast.errors.uploadFailed",
  TOO_MANY_FILES: "toast.errors.tooManyFiles",
});

const STATUS_TO_I18N_KEY = Object.freeze({
  [HTTP_STATUS.BAD_REQUEST]: "toast.errors.requestFailed",
  [HTTP_STATUS.UNAUTHORIZED]: "toast.errors.sessionExpired",
  [HTTP_STATUS.FORBIDDEN]: "toast.errors.forbidden",
  [HTTP_STATUS.NOT_FOUND]: "toast.errors.notFound",
  [HTTP_STATUS.CONFLICT]: "toast.errors.duplicateResource",
  [HTTP_STATUS.GONE]: "toast.errors.inviteExpired",
  [HTTP_STATUS.PAYLOAD_TOO_LARGE]: "toast.errors.fileTooLarge",
  [HTTP_STATUS.UNSUPPORTED_MEDIA_TYPE]: "toast.errors.unsupportedFileType",
  [HTTP_STATUS.UNPROCESSABLE_ENTITY]: "toast.errors.validationFailed",
  [HTTP_STATUS.TOO_MANY_REQUESTS]: "toast.errors.rateLimited",
  [HTTP_STATUS.INTERNAL_SERVER_ERROR]: "toast.errors.serverError",
  [HTTP_STATUS.BAD_GATEWAY]: "toast.errors.serviceUnavailable",
  [HTTP_STATUS.SERVICE_UNAVAILABLE]: "toast.errors.maintenance",
  [HTTP_STATUS.GATEWAY_TIMEOUT]: "toast.errors.timeout",
});

const ERROR_MESSAGES = Object.freeze({
  CLIENT_OFFLINE: "You appear to be offline. Please check your internet connection.",
  SERVICE_UNREACHABLE: "Unable to reach the SAMVOX service. The server may be temporarily down.",
  REQUEST_TIMEOUT: "The server took too long to respond. Please try again.",
  INTERNAL_SERVER_ERROR: "Something went wrong on our end. Please try again shortly.",
  MAINTENANCE_MODE_ACTIVE: "SAMVOX is currently in maintenance mode. Please wait a moment.",
  RATE_LIMIT_EXCEEDED: "You're doing that too often. Please wait a moment and try again.",
  TOKEN_EXPIRED: "Your session has expired. Please sign in again.",
  TOKEN_INVALID: "Your session has expired. Please sign in again.",
  SESSION_REVOKED: "You've been signed out for your security. Please sign in again.",
  INVALID_CREDENTIALS: "The email or password you entered is incorrect.",
  UNAUTHORIZED_ACCESS: "Please sign in to continue.",
  FORBIDDEN_ACTION: "You don't have permission to do that.",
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

    // Local JS error (e.g., "No refresh token available") — never leak raw JS error strings
    if (!isNetworkTransportError) {
      return {
        _isParsedApiError: true,
        message: i18n.t("toast.errors.sessionExpired", {
          defaultValue: ERROR_MESSAGES.TOKEN_EXPIRED,
        }),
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

    if (isOffline) {
      code = "CLIENT_OFFLINE";
    } else if (isTimeout) {
      code = "REQUEST_TIMEOUT";
    }

    const message = i18n.t(ERROR_CODE_TO_I18N_KEY[code], {
      defaultValue: ERROR_MESSAGES[code],
    });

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

  // Priority:
  // 1. Explicit allowlist of safe backend messages
  // 2. Curated errorCode -> i18n dictionary
  // 3. HTTP status -> i18n dictionary
  // 4. Generic 4xx / 5xx / unexpected fallback
  let message;
  if (
    !isTechnicalError &&
    typeof responseData?.message === "string" &&
    SAFE_BACKEND_MESSAGE_CODES.has(backendCode)
  ) {
    message = responseData.message;
  } else if (ERROR_CODE_TO_I18N_KEY[backendCode]) {
    message = i18n.t(ERROR_CODE_TO_I18N_KEY[backendCode], {
      defaultValue: ERROR_MESSAGES[backendCode] || "Something went wrong. Please try again.",
    });
  } else if (STATUS_TO_I18N_KEY[status]) {
    message = i18n.t(STATUS_TO_I18N_KEY[status], {
      defaultValue: "Something went wrong. Please try again.",
    });
  } else if (status >= 400 && status < 500) {
    message = i18n.t("toast.errors.requestFailed", {
      defaultValue: "We couldn't complete that request. Please check your details and try again.",
    });
  } else if (status >= 500) {
    message = i18n.t("toast.errors.serverError", {
      defaultValue: ERROR_MESSAGES.INTERNAL_SERVER_ERROR,
    });
  } else {
    message = i18n.t("toast.errors.unexpected", {
      defaultValue: "Something unexpected happened. Please try again.",
    });
  }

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