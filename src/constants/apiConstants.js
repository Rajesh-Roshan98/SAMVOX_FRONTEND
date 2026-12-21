/**
 * SAMVOX API Infrastructure & Route Contracts
 * Base Prefix: /api/v1 (configured via VITE_API_BASE_URL)
 * Strictly synchronized with SAMVOX_BACKEND route declarations.
 */

const rawBaseUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

// 1. Root Server URL (for WebSockets, media hosting, and root origin)
const SERVER_ROOT_URL = rawBaseUrl.replace(/\/api\/v1\/?$/, "").replace(/\/+$/, "");

// 2. Canonical REST API Base URL with /api/v1 prefix
const API_BASE_URL = `${SERVER_ROOT_URL}/api/v1`;

// Standard HTTP Status Codes utilized across frontend control flow and interceptors
const HTTP_STATUS = Object.freeze({
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,

  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  GONE: 410,
  PAYLOAD_TOO_LARGE: 413,
  UNSUPPORTED_MEDIA_TYPE: 415,
  UNPROCESSABLE_ENTITY: 422,
  TOO_MANY_REQUESTS: 429,

  INTERNAL_SERVER_ERROR: 500,
  BAD_GATEWAY: 502,
  SERVICE_UNAVAILABLE: 503,
  GATEWAY_TIMEOUT: 504,
});

const API_TIMEOUTS = Object.freeze({
  DEFAULT: 15000, // 15s standard HTTP request threshold
  UPLOAD: 60000,  // 60s for Cloudinary multipart media processing
});

const API_ENDPOINTS = Object.freeze({
  // System Bootstrap & Health
  CONFIG: "/config/client",
  HEALTH: "/health",

  // Public Contact Us
  CONTACT: {
    SUBMIT: "/contacts",
  },

  // Security & CSRF
  CSRF: {
    GET_TOKEN: "/csrf-token",
  },

  // Authentication & Identity Lifecycle
  AUTH: {
    REGISTER: "/auth/register",
    LOGIN: "/auth/login",
    REFRESH_TOKEN: "/auth/refresh-token",
    LOGOUT: "/auth/logout",
    LOGOUT_ALL: "/auth/logout-all",
    VERIFY_EMAIL: "/auth/verify-email",
    RESEND_OTP: "/auth/resend-otp",
    FORGOT_PASSWORD: "/auth/forgot-password",
    VERIFY_RESET_OTP: "/auth/verify-reset-otp",
    RESET_PASSWORD: "/auth/reset-password",
    CHANGE_PASSWORD: "/auth/change-password",
    SEND_STEPUP_OTP: "/auth/send-stepup-otp",
    VERIFY_IDENTITY: "/auth/verify-identity",
    GOOGLE: "/auth/google",
    GOOGLE_START: "/auth/google/start",
    GITHUB: "/auth/github",
    GITHUB_START: "/auth/github/start",
    TWO_FACTOR_ENABLE: "/auth/2fa/enable",
    TWO_FACTOR_CONFIRM: "/auth/2fa/confirm-enable",
    TWO_FACTOR_VERIFY: "/auth/2fa/verify",
    TWO_FACTOR_DISABLE: "/auth/2fa/disable",
    ACCOUNT: "/auth/account", // DELETE soft-deletion with 30-day grace
    ME: "/auth/me",
  },

  // Multi-Device Hardware Sessions
  SESSIONS: {
    BASE: "/sessions",
    CURRENT: "/sessions/current",
    OTHERS: "/sessions/others",
    HISTORY: "/sessions/history",
    STATISTICS: "/sessions/statistics",
    BY_ID: (sessionId) => `/sessions/${sessionId}`,
    NAME: (sessionId) => `/sessions/${sessionId}/name`,
    TRUST: (sessionId) => `/sessions/${sessionId}/trust`,
  },
  
  // User Discovery & Relationships
  USERS: {
    SEARCH: "/users/search",
    RECENT_CONTACTS: "/users/recent-contacts",
    CONTACTS: "/users/contacts",
    CONTACT: (userId) => `/users/${userId}/contact`,
    SUGGESTIONS: "/users/suggestions",
    PRESENCE: "/users/presence",
    BY_ID: (userId) => `/users/${userId}`,
    USER_PRESENCE: (userId) => `/users/${userId}/presence`,
    MUTUAL_GROUPS: (userId) => `/users/${userId}/mutual-groups`,
    BLOCK: (userId) => `/users/${userId}/block`, // POST to block, DELETE to unblock
    MUTE: (userId) => `/users/${userId}/mute`,   // POST to mute, DELETE to unmute
    REPORT: (userId) => `/users/${userId}/report`,
  },

  // Profile Management
  PROFILE: {
    BASE: "/profile",
    ME: "/profile/me",
    UPDATE: "/profile/update",
    AVATAR: "/profile/avatar",
    BY_USERNAME: (username) => `/profile/${username}`,
  },

  // Conversations & Inboxes
  CHATS: {
    BASE: "/chats",
    SEARCH: "/chats/search",
    DIRECT: "/chats/direct",
    BY_ID: (chatId) => `/chats/${chatId}`,
    PIN: (chatId) => `/chats/${chatId}/pin`,
    UNPIN: (chatId) => `/chats/${chatId}/unpin`,
    ARCHIVE: (chatId) => `/chats/${chatId}/archive`,
    UNARCHIVE: (chatId) => `/chats/${chatId}/unarchive`,
    MUTE: (chatId) => `/chats/${chatId}/mute`,
    UNMUTE: (chatId) => `/chats/${chatId}/unmute`,
    RESTORE: (chatId) => `/chats/${chatId}/restore`,
  },

  // Timeline Messaging
  MESSAGES: {
    BASE: "/messages",
    SEARCH: "/messages/search",
    TARGET_HISTORY: (targetId) => `/messages/target/${targetId}`,
    BY_ID: (messageId) => `/messages/${messageId}`,
    EDIT: (messageId) => `/messages/${messageId}/edit`,
    REACT: (messageId) => `/messages/${messageId}/react`, // POST to react, DELETE to remove
    SEEN: (messageId) => `/messages/${messageId}/seen`,
    PIN: (messageId) => `/messages/${messageId}/pin`,     // Controlled via { pinned: boolean }
    STAR: (messageId) => `/messages/${messageId}/star`,   // Controlled via { starred: boolean }
  },

  // Group Communities
  GROUPS: {
    BASE: "/groups",
    BY_ID: (groupId) => `/groups/${groupId}`,
    MEMBERS: (groupId) => `/groups/${groupId}/members`,
    REMOVE_MEMBER: (groupId, userId) => `/groups/${groupId}/members/${userId}`,
    PROMOTE_ADMIN: (groupId, userId) => `/groups/${groupId}/admins/${userId}/promote`,
    DEMOTE_ADMIN: (groupId, userId) => `/groups/${groupId}/admins/${userId}/demote`,
    TRANSFER_OWNERSHIP: (groupId) => `/groups/${groupId}/transfer-ownership`,
    LEAVE: (groupId) => `/groups/${groupId}/leave`,
    INVITE_LINK: (groupId) => `/groups/${groupId}/invite`,
    JOIN_VIA_INVITE: (inviteCode) => `/groups/invite/${inviteCode}`,
    REQUEST_JOIN: (groupId) => `/groups/${groupId}/request`,
    SETTINGS: (groupId) => `/groups/${groupId}/settings`,
  },

  // Notification Inbox
  NOTIFICATIONS: {
    BASE: "/notifications",
    UNREAD_COUNT: "/notifications/unread-count",
    READ: (id) => `/notifications/${id}/read`,
    READ_ALL: "/notifications/read-all",
    READ_MANY: "/notifications/read-many",
    CLEAR_ALL: "/notifications/clear-all",
    DELETE_MANY: "/notifications/delete-many",
    BY_ID: (id) => `/notifications/${id}`,
  },

  // User Settings & Privacy
  SETTINGS: {
    BASE: "/settings",
    PRIVACY: "/settings/privacy",
    NOTIFICATIONS: "/settings/notifications",
    APPEARANCE: "/settings/appearance",
    CHAT: "/settings/chat",
    SECURITY: "/settings/security",
    DATA_STORAGE: "/settings/data-storage",
    RESET: "/settings/reset",
    EXPORT_DATA: "/settings/export-data",
  },

  // Multipart Upload Handlers
  UPLOADS: {
    AVATAR: "/uploads/avatar",
    COVER: "/uploads/cover",
    CHAT_MEDIA: "/uploads/chat-media",
    VOICE: "/uploads/voice",
    ATTACHMENT: "/uploads/attachment",
    GROUP_AVATAR: (groupId) => `/uploads/group-avatar/${groupId}`,
    MULTIPLE: "/uploads/multiple",
  },
});

// ================= EXPORTS =================
export {
  SERVER_ROOT_URL,
  API_BASE_URL,
  HTTP_STATUS,
  API_TIMEOUTS,
  API_ENDPOINTS,
};