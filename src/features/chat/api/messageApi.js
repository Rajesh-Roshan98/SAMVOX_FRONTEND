/**
 * Timeline Messaging Network Gateway
 * Communicates directly with backend /api/v1/messages endpoints via apiClient.
 */

import { apiClient } from "@/services/api/apiClient";
import { API_ENDPOINTS } from "@/constants/apiConstants";

export const messageApi = {
  /**
   * Fetches paginated message history for a Chat or Group container.
   * Matches backend: GET /api/v1/messages/target/:targetId?page=1&limit=50
   * @param {string} targetId
   * @param {{ page?: number, limit?: number }} params
   */
  async getMessagesByTarget(targetId, { page = 1, limit = 50 } = {}) {
    if (!targetId) throw new Error("Target conversation ID is required.");

    const response = await apiClient.get(
      API_ENDPOINTS.MESSAGES.TARGET_HISTORY(targetId),
      { params: { page, limit } }
    );

    // Normalize PaginationService.formatPaginatedResponse envelope (handles nested data.data safely)
    const rawMessages = Array.isArray(response)
      ? response
      : Array.isArray(response?.data)
      ? response.data
      : Array.isArray(response?.data?.data)
      ? response.data.data
      : response?.messages || response?.items || [];
    const messages = Array.isArray(rawMessages) ? rawMessages : [];

    const pagination = response?.pagination || {};
    const hasMore =
      typeof pagination.hasNextPage === "boolean"
        ? pagination.hasNextPage
        : messages.length >= limit;

    return {
      messages,
      page: pagination.page || page,
      hasMore,
    };
  },

  /**
   * Sends a new text, media, voice, or reply message.
   * Matches backend: POST /api/v1/messages -> messageValidation.sendMessageSchema
   * @param {Object} payload
   */
  async sendMessage(payload) {
    return apiClient.post(API_ENDPOINTS.MESSAGES.BASE, payload);
  },

  /**
   * Edits an existing text message owned by the sender.
   * Matches backend: PATCH /api/v1/messages/:messageId/edit
   * @param {string} messageId
   * @param {string} content
   */
  async editMessage(messageId, content) {
    return apiClient.patch(API_ENDPOINTS.MESSAGES.EDIT(messageId), { content });
  },

  /**
   * Soft-deletes a message for the current user or for everyone.
   * Matches backend: DELETE /api/v1/messages/:messageId (body: { deletedForEveryone })
   * @param {string} messageId
   * @param {boolean} deletedForEveryone
   */
  async deleteMessage(messageId, deletedForEveryone = false) {
    return apiClient.delete(API_ENDPOINTS.MESSAGES.BY_ID(messageId), {
      data: { deletedForEveryone },
    });
  },

  /**
   * Adds an emoji reaction to a message.
   * Matches backend: POST /api/v1/messages/:messageId/react
   * @param {string} messageId
   * @param {string} emoji
   */
  async reactToMessage(messageId, emoji) {
    return apiClient.post(API_ENDPOINTS.MESSAGES.REACT(messageId), { emoji });
  },

  /**
   * Removes an emoji reaction from a message.
   * Matches backend: DELETE /api/v1/messages/:messageId/react (body: { emoji })
   * @param {string} messageId
   * @param {string} emoji
   */
  async removeReaction(messageId, emoji) {
    return apiClient.delete(API_ENDPOINTS.MESSAGES.REACT(messageId), {
      data: { emoji },
    });
  },

  /**
   * Marks a specific message as seen.
   * Matches backend: PATCH /api/v1/messages/:messageId/seen
   * @param {string} messageId
   */
  async markMessageSeen(messageId) {
    return apiClient.patch(API_ENDPOINTS.MESSAGES.SEEN(messageId));
  },

  /**
   * Pins or unpins a message in the conversation.
   * Matches backend: PATCH /api/v1/messages/:messageId/pin
   * @param {string} messageId
   * @param {boolean} pinned
   */
  async pinMessage(messageId, pinned) {
    return apiClient.patch(API_ENDPOINTS.MESSAGES.PIN(messageId), { pinned });
  },

  /**
   * Stars or unstars a message in user favorites.
   * Matches backend: PATCH /api/v1/messages/:messageId/star
   * @param {string} messageId
   * @param {boolean} starred
   */
  async starMessage(messageId, starred) {
    return apiClient.patch(API_ENDPOINTS.MESSAGES.STAR(messageId), { starred });
  },

  /**
   * Searches messages globally or within a target conversation.
   * Matches backend: GET /api/v1/messages/search
   */
  async searchMessages({ query, targetId, targetModel, page = 1, limit = 30 }) {
    return apiClient.get(API_ENDPOINTS.MESSAGES.SEARCH, {
      params: { query, targetId, targetModel, page, limit },
    });
  },
};

export default messageApi;