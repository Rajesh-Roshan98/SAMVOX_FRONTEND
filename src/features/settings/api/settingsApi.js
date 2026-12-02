/**
 * Cross-Device User Settings Network Gateway
 * Communicates directly with backend /api/v1/settings atomic section endpoints.
 */

import { apiClient } from "@/services/api/apiClient";
import { API_ENDPOINTS } from "@/constants/apiConstants";

export const settingsApi = {
  /**
   * Retrieves complete settings document for the authenticated user.
   * Matches backend: GET /api/v1/settings
   */
  async getUserSettings() {
    return apiClient.get(API_ENDPOINTS.SETTINGS.BASE);
  },

  /**
   * Patches privacy preferences.
   * Matches backend: PATCH /api/v1/settings/privacy -> settingsValidation.updatePrivacySchema
   */
  async updatePrivacy(payload) {
    return apiClient.patch(`${API_ENDPOINTS.SETTINGS.BASE}/privacy`, payload);
  },

  /**
   * Patches notification alert preferences.
   * Matches backend: PATCH /api/v1/settings/notifications -> settingsValidation.updateNotificationSchema
   */
  async updateNotifications(payload) {
    return apiClient.patch(`${API_ENDPOINTS.SETTINGS.BASE}/notifications`, payload);
  },

  /**
   * Patches messaging workspace preferences.
   * Matches backend: PATCH /api/v1/settings/chat -> settingsValidation.updateChatSchema
   */
  async updateChat(payload) {
    return apiClient.patch(`${API_ENDPOINTS.SETTINGS.BASE}/chat`, payload);
  },

  /**
   * Patches appearance preferences (theme, language, timeFormat).
   * Matches backend: PATCH /api/v1/settings/appearance -> settingsValidation.updateAppearanceSchema
   */
  async updateAppearance(payload) {
    return apiClient.patch(`${API_ENDPOINTS.SETTINGS.BASE}/appearance`, payload);
  },

  /**
   * Patches security preferences (2FA, loginAlerts, deviceNotifications, sessionTimeout).
   * Matches backend: PATCH /api/v1/settings/security -> settingsValidation.updateSecuritySchema
   */
  async updateSecurity(payload) {
    return apiClient.patch(`${API_ENDPOINTS.SETTINGS.BASE}/security`, payload);
  },

  /**
   * Patches media upload quality & low-data call settings.
   * Matches backend: PATCH /api/v1/settings/data-storage -> settingsValidation.updateDataStorageSchema
   */
  async updateDataStorage(payload) {
    return apiClient.patch(`${API_ENDPOINTS.SETTINGS.BASE}/data-storage`, payload);
  },

  /**
   * Resets all user settings back to system defaults.
   * Matches backend: POST /api/v1/settings/reset -> settingsValidation.resetSettingsSchema
   */
  async resetSettings() {
    return apiClient.post(`${API_ENDPOINTS.SETTINGS.BASE}/reset`, {
      confirmReset: true,
    });
  },

  /**
   * Initiates a GDPR-compliant user data export archive (24h cooldown enforced by backend).
   * Matches backend: POST /api/v1/settings/export-data -> settingsValidation.requestDataExportSchema
   * @param {"json"|"html"} [format="json"]
   */
  async requestDataExport({ format = "html", verificationToken } = {}) {
    return apiClient.post(`${API_ENDPOINTS.SETTINGS.BASE}/export-data`, {
      format,
      verificationToken,
    });
  },
};

export default settingsApi;