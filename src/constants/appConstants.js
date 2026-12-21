/**
 * SAMVOX Core Application Constants
 * 100% Backend-Driven: Holds ZERO hardcoded operational limits.
 * All limits, sizes, and validation bounds are populated directly from the backend at runtime.
 */

export const APP_CONFIG = Object.freeze({
  NAME: "SAMVOX",
  TAGLINE: "Where Conversations Connect",
  SUBTITLE: "Samvaad + Voice — Real-time dialogue built for clarity, authentic connection, and privacy without noise.",
  VERSION: "1.0.0",
});

/**
 * Dynamic container for server-supplied configurations.
 * Initialized with safe baseline fallbacks to prevent synchronous import crashes
 * before syncAppConstantsWithBackend() receives the live backend values.
 */
export const APP_CONSTANTS = {
  PAGINATION: {
    DEFAULT_PAGE: 1,
    DEFAULT_LIMIT: 20,
    MAX_LIMIT: 100,
  },
  UPLOADS: {
    MAX_AVATAR_SIZE: 5 * 1024 * 1024,
    MAX_COVER_SIZE: 8 * 1024 * 1024,
    MAX_CHAT_IMAGE_SIZE: 10 * 1024 * 1024,
    MAX_VOICE_SIZE: 10 * 1024 * 1024,
    MAX_DOCUMENT_SIZE: 25 * 1024 * 1024,
    MAX_MEDIA_SIZE: 50 * 1024 * 1024,
    MAX_MULTIPLE_FILES_COUNT: 10,
    SUPPORTED_IMAGE_TYPES: ["image/jpeg", "image/png", "image/webp", "image/gif"],
    SUPPORTED_DOCUMENT_TYPES: ["application/pdf", "text/plain"],
    SUPPORTED_AUDIO_TYPES: ["audio/mpeg", "audio/wav", "audio/ogg", "audio/mp4"],
    SUPPORTED_VIDEO_TYPES: ["video/mp4", "video/webm", "video/quicktime"],
  },
  AUTH: {
    OTP_LENGTH: 6,
    RESEND_OTP_COOLDOWN_SECONDS: 60,
    PASSWORD_MIN_LENGTH: 8,
    PASSWORD_MAX_LENGTH: 16,
  },
  VALIDATION: {
    NAME_MIN_LENGTH: 2,
    NAME_MAX_LENGTH: 50,
    USERNAME_MIN_LENGTH: 3,
    USERNAME_MAX_LENGTH: 30,
    MESSAGE_MAX_LENGTH: 5000,
  },
  GROUP: {
    MIN_NAME_LENGTH: 3,
    MAX_NAME_LENGTH: 100,
    MAX_MEMBERS: 256,
    MAX_ADMINS: 10,
  },
  CHAT: {
    MAX_PINNED_CHATS: 5,
  },
  TARGET_MODELS: {
    CHAT: "Chat",
    GROUP: "Group",
    USER: "User",
    MESSAGE: "Message",
  },
};

/**
 * Deep merge utility to copy the backend constants tree into the frontend object
 */
const BLOCKED_KEYS = new Set(["__proto__", "constructor", "prototype"]);

function deepMerge(target, source) {
  for (const key of Object.keys(source)) {
    if (BLOCKED_KEYS.has(key)) continue;

    if (
      source[key] instanceof Object &&
      !Array.isArray(source[key])
    ) {
      if (!target[key]) target[key] = {};
      deepMerge(target[key], source[key]);
    } else {
      target[key] = source[key];
    }
  }
  return target;
}

/**
 * Injects the backend's APP_CONSTANTS into the frontend application.
 * Call this on app bootstrap or login.
 * @param {Record<string, any>} serverConstants
 */
export function syncAppConstantsWithBackend(serverConstants) {
  if (!serverConstants || typeof serverConstants !== "object") return;
  deepMerge(APP_CONSTANTS, serverConstants);
}

// ==========================================
// CLIENT PRESENTATION ENUMS ONLY
// (UI icons, render types, and tick statuses)
// ==========================================

export const MESSAGE_STATUS = Object.freeze({
  PENDING: "pending",     // Clock icon
  SENT: "sent",           // Single tick
  DELIVERED: "delivered", // Double tick
  READ: "read",           // Blue double tick
  FAILED: "failed",       // Red exclamation
  EDITED: "edited",
  DELETED: "deleted",
});

export const MESSAGE_TYPES = Object.freeze({
  TEXT: "text",
  IMAGE: "image",
  VIDEO: "video",
  AUDIO: "audio",
  VOICE: "voice",
  FILE: "file",
  GIF: "gif",
  LOCATION: "location",
  CONTACT: "contact",
  POLL: "poll",
  SYSTEM: "system",
});