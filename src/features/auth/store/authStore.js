/**
 * Canonical In-Memory Authentication & Session Store (Zustand)
 * Protects against XSS attacks by retaining access tokens strictly in RAM.
 * Matches backend User schema and AuthService response envelopes.
 */

import { create } from "zustand";
import { devtools } from "zustand/middleware";
import { logger } from "@/utils/logger";

const initialState = {
  // Serialized user profile matching User.js & AuthDTO
  user: null,

  // Ephemeral in-memory JWT tokens (never stored in localStorage)
  accessToken: null,
  refreshToken: null,

  // Active MongoDB hardware session ID
  sessionId: null,

  // Derived application authentication flags
  isAuthenticated: false,
  isInitializing: true,
  isClientOffline: false,
  isServerUnreachable: false,
};

export const authStore = create(
  devtools(
    (set) => ({
      ...initialState,

      /**
       * Full atomic authentication payload hydration (e.g., on Login, Register, or Session Hydrate)
       * @param {{
       *   user: Record<string, any>,
       *   tokens: { accessToken: string, refreshToken?: string },
       *   session?: { _id: string }
       * }} payload
       */
      setAuth: (payload) => {
        if (!payload) return;

        const { user, tokens, session } = payload;
        const accessToken = tokens?.accessToken || null;
        const refreshToken = tokens?.refreshToken || null;
        const rawSessionId = session?.id || session?._id || null;
        const sessionId = rawSessionId ? rawSessionId.toString() : null;

        logger.debug("AuthStore", `Setting active session for user: ${user?.username || user?._id}`);
        if (accessToken && user) {
          try {
            localStorage.setItem("samvox_has_session", "1");
          } catch {
            // Ignore storage errors in restricted environments
          }
        }

        set(
          {
            user: user || null,
            accessToken,
            refreshToken,
            sessionId,
            isAuthenticated: Boolean(accessToken && user),
            isInitializing: false,
            isClientOffline: false,
            isServerUnreachable: false,
          },
          false,
          "auth/setAuth"
        );
      },

      /**
       * Dedicated JWT rotation updater invoked by refreshToken.js
       * Preserves active user profile and session identity while rotating token strings
       * @param {string} newAccessToken
       * @param {string} [newRefreshToken]
       */
      setTokens: (newAccessToken, newRefreshToken = null) => {
        if (!newAccessToken) return;

        set(
          (state) => ({
            accessToken: newAccessToken,
            refreshToken: newRefreshToken || state.refreshToken,
            isAuthenticated: true,
          }),
          false,
          "auth/setTokens"
        );
      },

      /**
       * Granular user profile updater (e.g., avatar, bio, statusMessage, presence)
       * Avoids mutating active token pairs
       * @param {Partial<Record<string, any>>} updatedFields
       */
      setUser: (updatedFields) => {
        if (!updatedFields) return;

        set(
          (state) => ({
            user: state.user ? { ...state.user, ...updatedFields } : updatedFields,
          }),
          false,
          "auth/setUser"
        );
      },

      /**
       * Toggles initial bootstrap loading flag
       * @param {boolean} isInitializing
       */
      setInitializing: (isInitializing) => {
        set({ isInitializing }, false, "auth/setInitializing");
      },

      /**
       * Toggles client internet offline connectivity flag
       * @param {boolean} isClientOffline
       */
      setClientOffline: (isClientOffline) => {
        set({ isClientOffline }, false, "auth/setClientOffline");
      },

      /**
       * Toggles server unreachable / backend outage flag
       * @param {boolean} isServerUnreachable
       */
      setServerUnreachable: (isServerUnreachable) => {
        set({ isServerUnreachable }, false, "auth/setServerUnreachable");
      },

      /**
       * Resets in-memory authentication state (e.g., logout or token rejection)
       */
      logout: () => {
        logger.info("AuthStore", "Clearing active authentication state.");
        try {
          localStorage.removeItem("samvox_has_session");
        } catch {
          // Ignore storage errors in restricted environments
        }
        set(
          {
            ...initialState,
            isInitializing: false,
          },
          false,
          "auth/logout"
        );
      },
    }),
    { name: "SamvoxAuthStore", enabled: !import.meta.env.PROD }
  )
);