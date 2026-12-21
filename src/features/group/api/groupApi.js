/**
 * Group Communities & Role Management Network Gateway
 * Communicates directly with backend /api/v1/groups endpoints via apiClient.
 */

import { apiClient } from "@/services/api/apiClient";
import { API_ENDPOINTS } from "@/constants/apiConstants";

export const groupApi = {
  // ==========================================
  // 1. CORE GROUP CRUD
  // ==========================================

  /**
   * Fetches all groups where the authenticated user is a member.
   * Matches backend: GET /api/v1/groups
   */
  async getUserGroups() {
    return apiClient.get(API_ENDPOINTS.GROUPS.BASE);
  },

  /**
   * Fetches detailed group metadata, member roster, permissions, and admin invite/request data.
   * Matches backend: GET /api/v1/groups/:groupId
   * @param {string} groupId
   */
  async getGroupById(groupId) {
    if (!groupId) throw new Error("Group ID is required.");
    return apiClient.get(API_ENDPOINTS.GROUPS.BY_ID(groupId));
  },

  /**
   * Creates a new group community.
   * Matches backend: POST /api/v1/groups -> groupValidation.createGroupSchema
   * @param {{
   *   name: string,
   *   description?: string,
   *   members: string[],
   *   isPublic?: boolean,
   *   allowMemberAdd?: boolean,
   *   allowMemberInvite?: boolean,
   *   allowMemberEditInfo?: boolean,
   *   allowMemberSendMessages?: boolean
   * }} payload
   */
  async createGroup(payload) {
    return apiClient.post(API_ENDPOINTS.GROUPS.BASE, payload);
  },

  /**
   * Updates core group metadata (name, description, isPublic).
   * Matches backend: PUT /api/v1/groups/:groupId -> groupValidation.updateGroupSchema
   * @param {string} groupId
   * @param {{ name?: string, description?: string, isPublic?: boolean }} payload
   */
  async updateGroup(groupId, payload) {
    if (!groupId) throw new Error("Group ID is required.");
    return apiClient.put(API_ENDPOINTS.GROUPS.BY_ID(groupId), payload);
  },

  /**
   * Updates dynamic group permission toggles.
   * Matches backend: PATCH /api/v1/groups/:groupId/settings -> groupValidation.updateGroupSettingsSchema
   * @param {string} groupId
   * @param {{
   *   allowMemberAdd?: boolean,
   *   allowMemberInvite?: boolean,
   *   allowMemberEditInfo?: boolean,
   *   allowMemberSendMessages?: boolean
   * }} settingsPayload
   */
  async updateGroupSettings(groupId, settingsPayload) {
    if (!groupId) throw new Error("Group ID is required.");
    return apiClient.patch(`${API_ENDPOINTS.GROUPS.BY_ID(groupId)}/settings`, settingsPayload);
  },

  /**
   * Permanently deletes a group (Creator only).
   * Matches backend: DELETE /api/v1/groups/:groupId
   * @param {string} groupId
   */
  async deleteGroup(groupId) {
    if (!groupId) throw new Error("Group ID is required.");
    return apiClient.delete(API_ENDPOINTS.GROUPS.BY_ID(groupId));
  },

  // ==========================================
  // 2. MEMBER & ROLE MANAGEMENT
  // ==========================================

  /**
   * Adds one or more users (max 50) to an existing group.
   * Matches backend: POST /api/v1/groups/:groupId/members -> { userIds }
   * @param {string} groupId
   * @param {string[]} userIds
   */
  async addMembers(groupId, userIds) {
    if (!groupId) throw new Error("Group ID is required.");
    return apiClient.post(API_ENDPOINTS.GROUPS.MEMBERS(groupId), { userIds });
  },

  /**
   * Removes (kicks) a participant from the group.
   * Matches backend: DELETE /api/v1/groups/:groupId/members/:userId
   * @param {string} groupId
   * @param {string} userId
   */
  async removeMember(groupId, userId) {
    if (!groupId || !userId) throw new Error("Group ID and User ID are required.");
    return apiClient.delete(API_ENDPOINTS.GROUPS.REMOVE_MEMBER(groupId, userId));
  },

  /**
   * Leaves the group voluntarily.
   * Matches backend: POST /api/v1/groups/:groupId/leave
   * @param {string} groupId
   */
  async leaveGroup(groupId) {
    if (!groupId) throw new Error("Group ID is required.");
    return apiClient.post(API_ENDPOINTS.GROUPS.LEAVE(groupId));
  },

  /**
   * Promotes a regular member to Group Admin.
   * Matches backend: PUT /api/v1/groups/:groupId/admins/:userId/promote
   * @param {string} groupId
   * @param {string} userId
   */
  async promoteAdmin(groupId, userId) {
    if (!groupId || !userId) throw new Error("Group ID and User ID are required.");
    return apiClient.put(`${API_ENDPOINTS.GROUPS.BY_ID(groupId)}/admins/${userId}/promote`);
  },

  /**
   * Demotes a Group Admin back to regular Member.
   * Matches backend: PUT /api/v1/groups/:groupId/admins/:userId/demote
   * @param {string} groupId
   * @param {string} userId
   */
  async demoteAdmin(groupId, userId) {
    if (!groupId || !userId) throw new Error("Group ID and User ID are required.");
    return apiClient.put(`${API_ENDPOINTS.GROUPS.BY_ID(groupId)}/admins/${userId}/demote`);
  },

  /**
   * Transfers group ownership to another member (Creator only).
   * Matches backend: PUT /api/v1/groups/:groupId/transfer-ownership -> { newOwnerId }
   * @param {string} groupId
   * @param {string} newOwnerId
   */
  async transferOwnership(groupId, newOwnerId) {
    if (!groupId || !newOwnerId) throw new Error("Group ID and New Owner ID are required.");
    return apiClient.put(`${API_ENDPOINTS.GROUPS.BY_ID(groupId)}/transfer-ownership`, {
      newOwnerId,
    });
  },

  // ==========================================
  // 3. INVITE LINKS & PRIVATE JOIN REQUESTS
  // ==========================================

  /**
   * Generates or rotates the group's 16-char invite code.
   * Matches backend: POST /api/v1/groups/:groupId/invite
   * @param {string} groupId
   */
  async generateInviteLink(groupId, options = {}) {
    if (!groupId) throw new Error("Group ID is required.");
    return apiClient.post(API_ENDPOINTS.GROUPS.INVITE_LINK(groupId), options);
  },

  /**
   * Fetches safe group metadata preview for a given invite code before joining.
   * Matches backend: GET /api/v1/groups/invite/:inviteCode
   * @param {string} inviteCode
   */
  async getInvitePreview(inviteCode) {
    if (!inviteCode) throw new Error("Invite code is required.");
    return apiClient.get(`${API_ENDPOINTS.GROUPS.BASE}/invite/${inviteCode.trim()}`);
  },

  /**
   * Revokes the active group invite code.
   * Matches backend: DELETE /api/v1/groups/:groupId/invite
   * @param {string} groupId
   */
  async revokeInviteLink(groupId) {
    if (!groupId) throw new Error("Group ID is required.");
    return apiClient.delete(API_ENDPOINTS.GROUPS.INVITE_LINK(groupId));
  },

  /**
   * Joins a group using a valid invite code.
   * Matches backend: POST /api/v1/groups/invite/:inviteCode
   * @param {string} inviteCode
   */
  async joinViaInvite(inviteCode) {
    if (!inviteCode) throw new Error("Invite code is required.");
    return apiClient.post(`${API_ENDPOINTS.GROUPS.BASE}/invite/${inviteCode.trim()}`);
  },

  /**
   * Requests to join a private group.
   * Matches backend: POST /api/v1/groups/:groupId/request
   * @param {string} groupId
   */
  async requestJoin(groupId) {
    if (!groupId) throw new Error("Group ID is required.");
    return apiClient.post(`${API_ENDPOINTS.GROUPS.BY_ID(groupId)}/request`);
  },

  /**
   * Approves a pending join request (Admin/Creator only).
   * Matches backend: PUT /api/v1/groups/:groupId/requests/:userId/approve
   * @param {string} groupId
   * @param {string} userId
   */
  async approveRequest(groupId, userId) {
    if (!groupId || !userId) throw new Error("Group ID and User ID are required.");
    return apiClient.put(`${API_ENDPOINTS.GROUPS.BY_ID(groupId)}/requests/${userId}/approve`);
  },

  /**
   * Rejects a pending join request (Admin/Creator only).
   * Matches backend: PUT /api/v1/groups/:groupId/requests/:userId/reject
   * @param {string} groupId
   * @param {string} userId
   */
  async rejectRequest(groupId, userId) {
    if (!groupId || !userId) throw new Error("Group ID and User ID are required.");
    return apiClient.put(`${API_ENDPOINTS.GROUPS.BY_ID(groupId)}/requests/${userId}/reject`);
  },

  // ==========================================
  // 4. SEARCH & ANALYTICS
  // ==========================================

  /**
   * Fetches group statistics (member count, message count, media count).
   * Matches backend: GET /api/v1/groups/:groupId/stats
   * @param {string} groupId
   */
  async getGroupStats(groupId) {
    if (!groupId) throw new Error("Group ID is required.");
    return apiClient.get(`${API_ENDPOINTS.GROUPS.BY_ID(groupId)}/stats`);
  },

  /**
   * Searches members inside a specific group.
   * Matches backend: GET /api/v1/groups/:groupId/members/search?q=...
   */
  async searchMembers(groupId, { q = "", page = 1, limit = 30 } = {}) {
    if (!groupId) throw new Error("Group ID is required.");
    return apiClient.get(`${API_ENDPOINTS.GROUPS.BY_ID(groupId)}/members/search`, {
      params: { q, page, limit },
    });
  },

  /**
   * Searches message history inside a specific group.
   * Matches backend: GET /api/v1/groups/:groupId/messages/search?q=...
   */
  async searchGroupMessages(groupId, { q = "", page = 1, limit = 30 } = {}) {
    if (!groupId) throw new Error("Group ID is required.");
    return apiClient.get(`${API_ENDPOINTS.GROUPS.BY_ID(groupId)}/messages/search`, {
      params: { q, page, limit },
    });
  },

  /**
   * Fetches the current user's wrapped E2EE Room Key entries for a group (Phase 4).
   * Matches backend: GET /api/v1/groups/:groupId/keys
   */
  async getGroupKeys(groupId) {
    if (!groupId) throw new Error("Group ID is required.");
    return apiClient.get(`${API_ENDPOINTS.GROUPS.BY_ID(groupId)}/keys`);
  },

  /**
   * Publishes wrapped E2EE Room Keys for group members (Phase 4).
   * Matches backend: PUT /api/v1/groups/:groupId/keys
   */
  async saveGroupKeys(groupId, { keyVersion, keys }) {
    if (!groupId) throw new Error("Group ID is required.");
    return apiClient.put(`${API_ENDPOINTS.GROUPS.BY_ID(groupId)}/keys`, {
      keyVersion,
      keys,
    });
  },
};

export default groupApi;