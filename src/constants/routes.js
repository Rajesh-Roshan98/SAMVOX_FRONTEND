/**
 * Frontend Application Navigation Routes
 * Single source of truth for React Router paths and navigation helpers
 */

const ROUTES = Object.freeze({
  // Public Storefront
  LANDING: "/",

  // Public Auth Routes
  LOGIN: "/login",
  REGISTER: "/register",
  FORGOT_PASSWORD: "/forgot-password",
  RESET_PASSWORD: "/reset-password",

  // Authenticated Application Shell
  CHAT: "/chat",
  CHAT_ROOM: "/chat/:chatId",
  PROFILE: "/profile",
  SETTINGS: "/settings",
  SETTINGS_TAB: "/settings/:tab",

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
  settingsTab: (tabName) => `/settings/${tabName}`,
});

// ================= EXPORTS =================
export { ROUTES, ROUTE_BUILDERS };