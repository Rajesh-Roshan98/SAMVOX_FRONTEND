/**
 * Real-Time Notifications Network Gateway
 * Communicates with backend /api/v1/notifications endpoints via apiClient.
 */

import { apiClient } from "@/services/api/apiClient";
import { API_ENDPOINTS } from "@/constants/apiConstants";

export const notificationApi = {
  /**
   * Fetches paginated notifications with optional filters (category, isRead, priority).
   * Matches backend: GET /api/v1/notifications
   */
  async getNotifications({ page = 1, limit = 20, category, isRead } = {}) {
    const params = { page, limit };
    if (category) params.category = category;
    if (typeof isRead === "boolean") params.isRead = isRead;

    return apiClient.get(API_ENDPOINTS.NOTIFICATIONS.BASE, { params });
  },

  /**
   * Fetches total unread count and category breakdown.
   * Matches backend: GET /api/v1/notifications/unread-count
   */
  async getUnreadCount(category = null) {
    const params = category ? { category } : undefined;
    return apiClient.get(`${API_ENDPOINTS.NOTIFICATIONS.BASE}/unread-count`, { params });
  },

  /**
   * Marks a single notification as read.
   * Matches backend: PATCH /api/v1/notifications/:notificationId/read
   */
  async markAsRead(notificationId) {
    if (!notificationId) throw new Error("Notification ID is required.");
    return apiClient.patch(`${API_ENDPOINTS.NOTIFICATIONS.BASE}/${notificationId}/read`);
  },

  /**
   * Marks multiple selected notifications as read in batch.
   * Matches backend: PATCH /api/v1/notifications/read-many
   */
  async markManyAsRead(notificationIds, category = null) {
    const payload = { notificationIds };
    if (category) payload.category = category;
    return apiClient.patch(`${API_ENDPOINTS.NOTIFICATIONS.BASE}/read-many`, payload);
  },

  /**
   * Marks all notifications as read across the inbox (or within a specific category).
   * Matches backend: PATCH /api/v1/notifications/read-all
   */
  async markAllAsRead(category = null) {
    const params = category ? { category } : undefined;
    return apiClient.patch(`${API_ENDPOINTS.NOTIFICATIONS.BASE}/read-all`, null, {
      params,
    });
  },

  /**
   * Soft-deletes a single notification.
   * Matches backend: DELETE /api/v1/notifications/:notificationId
   */
  async deleteNotification(notificationId) {
    if (!notificationId) throw new Error("Notification ID is required.");
    return apiClient.delete(`${API_ENDPOINTS.NOTIFICATIONS.BASE}/${notificationId}`);
  },

  /**
   * Clears all notifications in the tray.
   * Matches backend: DELETE /api/v1/notifications/clear-all
   */
  async clearAllNotifications() {
    return apiClient.delete(`${API_ENDPOINTS.NOTIFICATIONS.BASE}/clear-all`);
  },
};

export default notificationApi;