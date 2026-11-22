/**
 * Conversation & Inbox Network Gateway
 * Communicates directly with backend /api/v1/chats endpoints via apiClient.
 */

import { apiClient } from "@/services/api/apiClient";
import { API_ENDPOINTS } from "@/constants/apiConstants";

export const chatApi = {
  /**
   * Retrieves the authenticated user's conversation inbox list.
   * Matches backend: GET /api/v1/chats -> ChatController.getUserChats
   * @returns {Promise<Array>}
   */
  async getUserChats() {
    const response = await apiClient.get(API_ENDPOINTS.CHATS.BASE);
    if (Array.isArray(response)) return response;
    if (Array.isArray(response?.chats)) return response.chats;
    return [];
  },

  /**
   * Retrieves full conversation details and participants by chatId.
   * Matches backend: GET /api/v1/chats/:chatId -> ChatController.getChatById
   * @param {string} chatId
   */
  async getChatById(chatId) {
    if (!chatId) throw new Error("Chat ID is required.");
    return apiClient.get(API_ENDPOINTS.CHATS.BY_ID(chatId));
  },

  /**
   * Creates or retrieves an existing 1-on-1 direct conversation with targetUserId.
   * Matches backend: POST /api/v1/chats/direct -> ChatController.createDirectChat
   * @param {string} targetUserId - 24-character MongoDB ObjectId
   */
  async createDirectChat(targetUserId) {
    if (!targetUserId) throw new Error("Target user ID is required.");
    return apiClient.post(API_ENDPOINTS.CHATS.DIRECT, { targetUserId });
  },

  /**
   * Explicit Pin / Unpin conversation actions.
   * Matches backend: PATCH /api/v1/chats/:chatId/pin & /unpin
   */
  async pinChat(chatId) {
    return apiClient.patch(API_ENDPOINTS.CHATS.PIN(chatId));
  },

  async unpinChat(chatId) {
    return apiClient.patch(API_ENDPOINTS.CHATS.UNPIN(chatId));
  },

  /**
   * Explicit Mute / Unmute conversation actions.
   * Matches backend: PATCH /api/v1/chats/:chatId/mute & /unmute
   */
  async muteChat(chatId) {
    return apiClient.patch(API_ENDPOINTS.CHATS.MUTE(chatId));
  },

  async unmuteChat(chatId) {
    return apiClient.patch(API_ENDPOINTS.CHATS.UNMUTE(chatId));
  },

  /**
   * Explicit Archive / Unarchive conversation actions.
   * Matches backend: PATCH /api/v1/chats/:chatId/archive & /unarchive
   */
  async archiveChat(chatId) {
    return apiClient.patch(API_ENDPOINTS.CHATS.ARCHIVE(chatId));
  },

  async unarchiveChat(chatId) {
    return apiClient.patch(API_ENDPOINTS.CHATS.UNARCHIVE(chatId));
  },

  /**
   * Soft-deletes or restores a conversation for the current user.
   * Matches backend: DELETE /api/v1/chats/:chatId & PATCH /api/v1/chats/:chatId/restore
   */
  async deleteChat(chatId) {
    return apiClient.delete(API_ENDPOINTS.CHATS.BY_ID(chatId));
  },

  async restoreChat(chatId) {
    return apiClient.patch(API_ENDPOINTS.CHATS.RESTORE(chatId));
  },
};

export default chatApi;