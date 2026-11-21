/**
 * Session Network Gateway API
 * Communicates directly with backend /api/v1/sessions endpoints via apiClient.
 */

import { apiClient } from "@/services/api/apiClient";
import { API_ENDPOINTS } from "@/constants/apiConstants";

export const sessionApi = {
  /**
   * Retrieves all active device sessions for the authenticated user.
   * Matches backend: GET /api/v1/sessions -> sessionController.getActiveSessions
   * @returns {Promise<{ totalActiveSessions: number, sessions: Array }>}
   */
  async getActiveSessions() {
    const response = await apiClient.get(API_ENDPOINTS.SESSIONS.BASE);
    // apiClient unwraps response.data.data -> { totalActiveSessions, sessions }
    return response || { totalActiveSessions: 0, sessions: [] };
  },

  /**
   * Retrieves details of the session associated with the current device.
   * Matches backend: GET /api/v1/sessions/current -> sessionController.getCurrentSession
   * @returns {Promise<{ session: Object }>}
   */
  async getCurrentSession() {
    return apiClient.get(API_ENDPOINTS.SESSIONS.CURRENT);
  },

  /**
   * Remotely logs out a specific device session by its MongoDB ObjectId.
   * Matches backend: DELETE /api/v1/sessions/:sessionId -> sessionController.revokeSession
   * @param {string} sessionId - 24-character MongoDB hex string
   * @returns {Promise<any>}
   */
  async revokeSession(sessionId) {
    if (!sessionId) {
      throw new Error("Session ID is required to revoke a device session.");
    }
    return apiClient.delete(API_ENDPOINTS.SESSIONS.BY_ID(sessionId));
  },

  /**
   * Logs out all active devices except the device making the request.
   * Matches backend: DELETE /api/v1/sessions/others -> sessionController.revokeOtherSessions
   * Backend uses req.deviceId from headers to preserve the current session.
   * @returns {Promise<any>}
   */
  async revokeOtherSessions() {
    return apiClient.delete(API_ENDPOINTS.SESSIONS.OTHERS);
  },

  /**
   * Panic Button: Logs out absolutely everywhere including the current device.
   * Matches backend: DELETE /api/v1/sessions -> sessionController.revokeAllSessions
   * @returns {Promise<any>}
   */
  async revokeAllSessions() {
    return apiClient.delete(API_ENDPOINTS.SESSIONS.BASE);
  },

  /**
   * Updates custom friendly label for a device session.
   * Matches backend: PATCH /api/v1/sessions/:sessionId/name -> sessionController.updateSessionName
   * @param {string} sessionId
   * @param {string} deviceName
   * @returns {Promise<any>}
   */
  async updateSessionName(sessionId, deviceName) {
    return apiClient.patch(API_ENDPOINTS.SESSIONS.NAME(sessionId), { deviceName });
  },
};

export default sessionApi;