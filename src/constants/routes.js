/**
 * Frontend Application Navigation Routes
 * Single source of truth for React Router paths and navigation helpers
 */

const ROUTES = Object.freeze({
  // Public Storefront & Information Architecture
  HOME: "/",
  LANDING: "/",
  FEATURES: "/features",
  SECURITY: "/security",
  HELP: "/help",
  HELP_ARTICLE: "/help/:slug",
  PRIVACY: "/privacy",
  TERMS: "/terms",
  CONTACT: "/contact",

  // Public Auth Routes
  AUTH: {
    LOGIN: "/login",
    REGISTER: "/register",
    VERIFY_EMAIL: "/verify-email",
    FORGOT_PASSWORD: "/forgot-password",
    CHANGE_PASSWORD: "/change-password",
  },

  // Authenticated Application Shell
  CHAT: {
    BASE: "/chat",
    ROOM: "/chat/:chatId",
    JOIN_GROUP: "/join/:inviteCode",
  },
  PROFILE: {
    BASE: "/profile",
  },
  SETTINGS: {
    BASE: "/settings",
    TAB: "/settings/:tab",
  },

  // Fallback & Error Routes
  UNAUTHORIZED: "/unauthorized",
  NOT_FOUND: "/404",
  WILDCARD: "*",
});

/**
 * Route Path Helpers for dynamic parameter generation
 */
const ROUTE_BUILDERS = Object.freeze({
  chatRoom: (chatId) => `/chat/${chatId}`,
  joinGroup: (inviteCode) => `/join/${inviteCode}`,
  settingsTab: (tabName) => `/settings/${tabName}`,
  helpArticle: (slug) => `/help/${slug}`,
});

// ================= EXPORTS =================
export { ROUTES, ROUTE_BUILDERS };
export default ROUTES;