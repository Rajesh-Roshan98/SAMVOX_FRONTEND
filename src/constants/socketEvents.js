/**
 * Baseline Engine Events.
 * All domain events (Presence, Messaging, Sessions, Rooms) are dynamically
 * synchronized from SAMVOX_BACKEND via /api/v1/config/client on application boot.
 */
export const SOCKET_EVENTS = {
  CONNECT: "connect",
  DISCONNECT: "disconnect",
  CONNECT_ERROR: "connect_error",
  ERROR: "error",
  USER_ONLINE: "user:online",
  USER_OFFLINE: "user:offline",
  MESSAGE_RECEIVED: "message:receive",
  MESSAGE_SEND: "message:send",
  MESSAGE_EDITED: "message:edited",
  MESSAGE_DELETED: "message:deleted",
  MESSAGE_REACTION: "message:reaction",
  MESSAGE_DELIVERED: "message:delivered",
  MESSAGE_SEEN: "message:seen",
  TYPING_START: "typing:start",
  TYPING_STOP: "typing:stop",
  JOIN_ACTIVE_CHATS: "chat:join_active",
  LEAVE_ACTIVE_CHATS: "chat:leave_active",
  SESSION_REVOKED: "session:revoked",
  SOCKET_RATE_LIMITED: "socket:rate_limited",
  GROUP_UPDATED: "group:updated",
  GROUP_MEMBER_ADDED: "group:member_added",
  GROUP_MEMBER_REMOVED: "group:member_removed",
  GROUP_MEMBER_LEFT: "group:member_left",
  GROUP_ADMIN_ADDED: "group:admin_added",
  GROUP_ADMIN_REMOVED: "group:admin_removed",
  GROUP_OWNER_CHANGED: "group:owner_changed",
  GROUP_SETTINGS_EDITING: "group:settings_editing",
  GROUP_SETTINGS_EDITING_STOPPED: "group:settings_editing_stopped",
  NOTIFICATION_NEW: "notification:new",
  NOTIFICATION_READ: "notification:read",
  NOTIFICATION_DELETED: "notification:deleted",
  NOTIFICATION_COUNT_UPDATED: "notification:count_updated",
  SETTINGS_UPDATED: "settings:updated",
  SETTINGS_RESET: "settings:reset",
  PRIVACY_UPDATED: "settings:privacy_updated",
};

/**
 * Dynamically synchronizes socket event names with the backend config payload
 * @param {Record<string, string>} serverSocketEvents
 */
export function syncSocketEventsWithBackend(serverSocketEvents) {
  if (!serverSocketEvents || typeof serverSocketEvents !== "object") return;
  Object.assign(SOCKET_EVENTS, serverSocketEvents);
}