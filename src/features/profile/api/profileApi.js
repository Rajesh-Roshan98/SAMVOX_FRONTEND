/**
 * User Profile Network Gateway
 * Communicates with backend /api/v1/profile endpoints via apiClient.
 */

import { apiClient } from "@/services/api/apiClient";
import { API_ENDPOINTS } from "@/constants/apiConstants";

export const profileApi = {
  /**
   * Fetches the authenticated user's complete private profile.
   * Matches backend: GET /api/v1/profile/me
   */
  async getMyProfile() {
    return apiClient.get(API_ENDPOINTS.PROFILE.ME);
  },

  /**
   * Updates editable profile fields (name, username, bio, avatar, coverImage).
   * Matches backend: PATCH /api/v1/profile/update -> profileValidation.updateProfileSchema
   * @param {{
   *   name?: string,
   *   username?: string,
   *   bio?: string,
   *   avatar?: string,
   *   coverImage?: string
   * }} payload
   */
  async updateProfile(payload) {
    return apiClient.patch(`${API_ENDPOINTS.PROFILE.BASE}/update`, payload);
  },

  /**
   * Deletes the current user's profile avatar and resets it to default.
   * Matches backend: DELETE /api/v1/profile/avatar
   */
  async deleteAvatar() {
    return apiClient.delete(`${API_ENDPOINTS.PROFILE.BASE}/avatar`);
  },

  /**
   * Fetches another user's public profile by username.
   * Matches backend: GET /api/v1/profile/:username
   * @param {string} username
   */
  async getUserProfileByUsername(username) {
    if (!username) throw new Error("Username is required.");
    return apiClient.get(`${API_ENDPOINTS.PROFILE.BASE}/${encodeURIComponent(username.trim())}`);
  },
};

export default profileApi;