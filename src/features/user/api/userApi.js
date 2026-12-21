/**
 * User Network Gateway API
 * Communicates with backend /api/v1/users endpoints via apiClient.
 */

import { apiClient } from "@/services/api/apiClient";
import { API_ENDPOINTS } from "@/constants/apiConstants";

export const userApi = {
  /**
   * Search users by full name or username.
   * Matches backend userValidation.searchUsersSchema (query: min 2 chars).
   * @param {{ query: string, page?: number, limit?: number }} params
   * @returns {Promise<any>}
   */
  async searchUsers({ query, page = 1, limit = 20 }) {
    return apiClient.get(API_ENDPOINTS.USERS.SEARCH, {
      params: { query: query.trim(), page, limit },
    });
  },

  /**
   * Fetch recent contacts.
   * @param {{ page?: number, limit?: number }} params
   * @returns {Promise<any>}
   */
  async getRecentContacts({ page = 1, limit = 20 } = {}) {
    return apiClient.get(API_ENDPOINTS.USERS.RECENT_CONTACTS, {
      params: { page, limit },
    });
  },

  /**
   * Fetch saved contacts.
   * @param {{ page?: number, limit?: number }} params
   * @returns {Promise<any>}
   */
  async getContacts({ page = 1, limit = 50 } = {}) {
    return apiClient.get(API_ENDPOINTS.USERS.CONTACTS, {
      params: { page, limit },
    });
  },

  /**
   * Save a user to in-app contacts.
   * @param {string} userId
   */
  async addContact(userId) {
    if (!userId) throw new Error("User ID is required.");
    return apiClient.post(API_ENDPOINTS.USERS.CONTACT(userId));
  },

  /**
   * Remove a user from in-app contacts.
   * @param {string} userId
   */
  async removeContact(userId) {
    if (!userId) throw new Error("User ID is required.");
    return apiClient.delete(API_ENDPOINTS.USERS.CONTACT(userId));
  },

  /**
   * Fetch suggested users.
   * @param {{ page?: number, limit?: number }} params
   * @returns {Promise<any>}
   */
  async getSuggestedUsers({ page = 1, limit = 20 } = {}) {
    return apiClient.get(API_ENDPOINTS.USERS.SUGGESTIONS, {
      params: { page, limit },
    });
  },

  /**
   * Fetch user public profile by ID.
   * @param {string} userId
   * @returns {Promise<any>}
   */
  async getPublicProfile(userId) {
    if (!userId) throw new Error("User ID is required.");
    return apiClient.get(API_ENDPOINTS.USERS.BY_ID(userId));
  },

  /**
   * Fetch user presence status by ID.
   * @param {string} userId
   * @returns {Promise<any>}
   */
  async getUserPresence(userId) {
    if (!userId) throw new Error("User ID is required.");
    return apiClient.get(API_ENDPOINTS.USERS.USER_PRESENCE(userId));
  },

  /**
   * Fetch mutual groups shared with a specific user.
   * @param {string} userId
   * @param {{ page?: number, limit?: number }} params
   * @returns {Promise<any>}
   */
  async getMutualGroups(userId, { page = 1, limit = 10 } = {}) {
    if (!userId) throw new Error("User ID is required.");
    return apiClient.get(API_ENDPOINTS.USERS.MUTUAL_GROUPS(userId), {
      params: { page, limit },
    });
  },

  /**
   * Block a user.
   * @param {string} userId
   * @returns {Promise<any>}
   */
  async blockUser(userId) {
    return apiClient.post(API_ENDPOINTS.USERS.BLOCK(userId));
  },

  /**
   * Unblock a user.
   * @param {string} userId
   * @returns {Promise<any>}
   */
  async unblockUser(userId) {
    return apiClient.delete(API_ENDPOINTS.USERS.BLOCK(userId));
  },

  /**
   * Mute a user.
   * @param {string} userId
   * @returns {Promise<any>}
   */
  async muteUser(userId) {
    return apiClient.post(API_ENDPOINTS.USERS.MUTE(userId));
  },

  /**
   * Unmute a user.
   * @param {string} userId
   * @returns {Promise<any>}
   */
  async unmuteUser(userId) {
    return apiClient.delete(API_ENDPOINTS.USERS.MUTE(userId));
  },

  /**
   * Submit a moderation report against a user.
   * @param {string} userId
   * @param {{ reason: string, details?: string }} payload
   * @returns {Promise<any>}
   */
  async reportUser(userId, { reason, details = "" }) {
    if (!userId) throw new Error("User ID is required.");
    return apiClient.post(API_ENDPOINTS.USERS.REPORT(userId), { reason, details });
  },

  /**
   * Publish authenticated user's ECDH P-256 SPKI public key (E2EE Phase 1).
   * @param {{ publicKey: string, keyVersion?: number }} payload
   */
  async publishPublicKey({ publicKey, keyVersion = 1 }) {
    return apiClient.put("/users/me/keys", { publicKey, keyVersion });
  },

  /**
   * Fetch another user's public key for ECDH shared-secret derivation (E2EE Phase 1).
   * @param {string} userId
   */
  async getPublicKey(userId) {
    if (!userId) throw new Error("User ID is required.");
    return apiClient.get(`/users/${userId}/public-key`);
  },

  /**
   * Save passphrase-encrypted private key backup blob (E2EE Phase 1/3).
   * @param {{ salt: string, iv: string, ciphertext: string, version?: number }} payload
   */
  async saveKeyBackup(payload) {
    return apiClient.put("/users/me/key-backup", payload);
  },

  /**
   * Fetch authenticated user's encrypted private key backup blob (E2EE Phase 1/3).
   */
  async getKeyBackup() {
    return apiClient.get("/users/me/key-backup");
  },
};

export default userApi;
