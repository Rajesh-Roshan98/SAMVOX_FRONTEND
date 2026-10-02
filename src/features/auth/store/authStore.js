/**
 * SAMVOX Authentication & In-Memory Token Store
 * Keeps short-lived accessTokens exclusively in memory to defend against XSS.
 * Syncs user snapshots and handles state invalidation on logout or token revocation.
 */

import { create } from "zustand";

export const useAuthStore = create((set, get) => ({
  // In-Memory Authentication State
  user: null,
  accessToken: null,
  refreshToken: null,
  isAuthenticated: false,
  isLoading: true,

  /**
   * Set or update the active authentication session
   * @param {{ user: Record<string, any>, accessToken: string, refreshToken?: string }} payload
   */
  setAuth: ({ user, accessToken, refreshToken }) => {
    set({
      user,
      accessToken,
      refreshToken: refreshToken || get().refreshToken,
      isAuthenticated: Boolean(accessToken && user),
      isLoading: false,
    });
  },

  /**
   * Update the short-lived access token after silent background rotation
   * @param {string} accessToken
   * @param {string} [refreshToken]
   */
  setTokens: (accessToken, refreshToken) => {
    set((state) => ({
      accessToken,
      refreshToken: refreshToken || state.refreshToken,
      isAuthenticated: Boolean(accessToken && state.user),
    }));
  },

  /**
   * Update profile attributes without modifying active tokens
   * @param {Record<string, any>} updatedUserFields
   */
  setUser: (updatedUserFields) => {
    set((state) => ({
      user: state.user ? { ...state.user, ...updatedUserFields } : null,
    }));
  },

  /**
   * Toggle initialization loading state
   * @param {boolean} isLoading
   */
  setLoading: (isLoading) => {
    set({ isLoading });
  },

  /**
   * Reset store upon logout, token revocation, or theft detection
   */
  logout: () => {
    set({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      isLoading: false,
    });
  },
}));

// Direct non-reactive getters and setters for Axios interceptors
export const authStore = {
  getState: () => useAuthStore.getState(),
  setState: (state) => useAuthStore.setState(state),
};

export default useAuthStore;