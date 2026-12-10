/**
 * TanStack React Query Key Factory
 * Produces deterministic, serializable cache keys for granular invalidation.
 */

export const queryKeys = Object.freeze({
  // Global App & Health
  health: {
    all: () => ["health"],
  },

  // Authentication & Identity
  auth: {
    all: () => ["auth"],
    me: () => ["auth", "me"],
    sessionValidation: () => ["auth", "session-validation"],
  },

  // Multi-Device Sessions
  sessions: {
    all: () => ["sessions"],
    list: (userId) => ["sessions", "list", userId],
    current: (userId) => ["sessions", "current", userId],
  },

  // User Discovery & Relations
  users: {
    all: () => ["users"],
    search: (query) => ["users", "search", query],
    recentContacts: (limit) => ["users", "recent-contacts", limit],
    contacts: (limit) => ["users", "contacts", limit],
    suggestions: (limit) => ["users", "suggestions", limit],
    mutualGroups: (userId) => ["users", "mutual-groups", userId],
    presence: (userIds) => ["users", "presence", userIds],
  },

  // User Profile
  profile: {
    all: () => ["profile"],
    me: () => ["profile", "me"],
    byUsername: (username) => ["profile", "by-username", username],
  },

  // Conversations (Inbox)
  chats: {
    all: () => ["chats"],
    list: (filter) => ["chats", "list", filter || "all"],
    detail: (chatId) => ["chats", "detail", chatId],
  },

  // Messages (Timeline History)
  messages: {
    all: () => ["messages"],
    infinite: (targetId) => ["messages", "infinite", targetId],
    detail: (messageId) => ["messages", "detail", messageId],
    pinned: (targetId) => ["messages", "pinned", targetId],
    starred: () => ["messages", "starred"],
  },

  // Group Communities
  groups: {
    all: () => ["groups"],
    detail: (groupId) => ["groups", "detail", groupId],
    members: (groupId) => ["groups", "members", groupId],
    settings: (groupId) => ["groups", "settings", groupId],
    joinRequests: (groupId) => ["groups", "join-requests", groupId],
  },

  // Notifications
  notifications: {
    all: () => ["notifications"],
    list: (page = 1, limit = 30, filter = "all") => [
      "notifications",
      "list",
      { page, limit, filter },
    ],
    unreadCount: () => ["notifications", "unread-count"],
  },

  // Settings & Customization
  settings: {
    all: () => ["settings"],
    me: () => ["settings", "details"],
    details: () => ["settings", "details"],
  },
});