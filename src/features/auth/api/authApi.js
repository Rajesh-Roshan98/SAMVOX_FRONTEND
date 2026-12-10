/**
 * Authentication Network Gateway API
 * Communicates directly with backend /api/v1/auth endpoints via the canonical apiClient.
 * Automatically injects CSRF tokens and device headers for mutating requests.
 */

import { apiClient } from "@/services/api/apiClient";
import { API_ENDPOINTS } from "@/constants/apiConstants";
import { deviceStorage } from "@/services/storage/deviceStorage";

export const authApi = {
  /**
   * Dispatches login credentials with hardware identifiers.
   * Matches backend authValidation.login schema.
   * @param {{ identifier: string, password: string }} credentials
   * @returns {Promise<any>}
   */
  async login({ identifier, password }) {
    const payload = {
      identifier: identifier.trim().toLowerCase(),
      password,
      deviceId: deviceStorage.getOrCreateDeviceId(),
      deviceName: deviceStorage.getOrCreateDeviceName(),
    };
    return apiClient.post(API_ENDPOINTS.AUTH.LOGIN, payload);
  },

  /**
   * Registers a new account.
   * Matches backend authValidation.register schema.
   * @param {{ username: string, email: string, password: string, name?: string }} data
   * @returns {Promise<any>}
   */
  async register({ email, password, name = "", username }) {
    const payload = {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      ...(username?.trim() ? { username: username.trim().toLowerCase() } : {}),
    };
    return apiClient.post(API_ENDPOINTS.AUTH.REGISTER, payload);
  },

  /**
   * Dispatches OTP generation for email verification or password reset.
   * Matches backend authValidation.sendOtp schema.
   * @param {{ email: string, purpose: string }} payload
   * @returns {Promise<any>}
   */
  async sendOtp({ email, purpose }) {
    return apiClient.post(API_ENDPOINTS.AUTH.RESEND_OTP || "/auth/resend-otp", {
      email: email.trim().toLowerCase(),
      purpose,
    });
  },

  /**
   * Verifies an OTP code for email confirmation.
   * Matches backend authValidation.verifyOtp schema.
   * @param {{ email: string, otp: string, purpose: string }} payload
   * @returns {Promise<any>}
   */
  async verifyOtp({ email, otp, purpose }) {
    return apiClient.post(API_ENDPOINTS.AUTH.VERIFY_EMAIL || "/auth/verify-email", {
      email: email.trim().toLowerCase(),
      otp: otp.trim(),
      purpose,
      deviceId: deviceStorage.getOrCreateDeviceId(),
      deviceName: deviceStorage.getOrCreateDeviceName(),
    });
  },

  /**
   * Initiates password recovery.
   * Matches backend authValidation.forgotPassword schema.
   * @param {{ email: string }} payload
   * @returns {Promise<any>}
   */
  async forgotPassword({ email }) {
    return apiClient.post(API_ENDPOINTS.AUTH.FORGOT_PASSWORD, {
      email: email.trim().toLowerCase(),
    });
  },

  /**
   * Verifies OTP code specifically for password reset recovery.
   * Matches backend router.post("/verify-reset-otp") route.
   * @param {{ email: string, otp: string, purpose?: string }} payload
   * @returns {Promise<any>}
   */
  async verifyResetOtp({ email, otp, purpose = "PASSWORD_RESET" }) {
    return apiClient.post(API_ENDPOINTS.AUTH.VERIFY_RESET_OTP, {
      email: email.trim().toLowerCase(),
      otp: otp.trim(),
      purpose,
    });
  },

  /**
   * Sets new password using verified OTP code.
   * Matches backend authValidation.resetPassword schema.
   * @param {{ email: string, otp: string, newPassword: string }} payload
   * @returns {Promise<any>}
   */
  async resetPassword({ email, otp, newPassword }) {
    return apiClient.post(API_ENDPOINTS.AUTH.RESET_PASSWORD, {
      email: email.trim().toLowerCase(),
      otp: otp.trim(),
      newPassword,
    });
  },

  /**
   * Updates password for the currently authenticated user.
   * Matches backend authValidation.changePassword schema.
   * @param {{ currentPassword: string, newPassword: string }} payload
   * @returns {Promise<any>}
   */
  async changePassword({ currentPassword, newPassword }) {
    return apiClient.post(API_ENDPOINTS.AUTH.CHANGE_PASSWORD, {
      currentPassword,
      newPassword,
    });
  },

  /**
   * Revokes current hardware session on MongoDB and invalidates server cookies.
   * Matches backend sessionValidation.logoutDeviceSchema.
   * @returns {Promise<any>}
   */
  async logout() {
    const deviceId = deviceStorage.getOrCreateDeviceId();
    return apiClient.post(API_ENDPOINTS.AUTH.LOGOUT, { deviceId });
  },

  /**
   * Silently rotates access token using the HttpOnly refresh cookie.
   * @returns {Promise<any>}
   */
  async refreshToken() {
    return apiClient.post(API_ENDPOINTS.AUTH.REFRESH_TOKEN, {});
  },

  /**
   * Retrieves active authenticated user profile.
   * @returns {Promise<any>}
   */
  async getMe() {
    return apiClient.get(API_ENDPOINTS.AUTH.ME || "/auth/me");
  },

  async sendStepUpOtp() {
    return apiClient.post(API_ENDPOINTS.AUTH.SEND_STEPUP_OTP, {});
  },

  async verifyIdentity({ method = "password", password, otp }) {
    return apiClient.post(API_ENDPOINTS.AUTH.VERIFY_IDENTITY, {
      method,
      ...(password ? { password } : {}),
      ...(otp ? { otp: otp.trim() } : {}),
    });
  },

  async loginWithGoogle({ code, idToken }) {
    return apiClient.post(API_ENDPOINTS.AUTH.GOOGLE, {
      ...(code ? { code } : {}),
      ...(idToken ? { idToken } : {}),
      deviceId: deviceStorage.getOrCreateDeviceId(),
      deviceName: deviceStorage.getOrCreateDeviceName(),
    });
  },

  async loginWithGithub({ code }) {
    return apiClient.post(API_ENDPOINTS.AUTH.GITHUB, {
      code,
      deviceId: deviceStorage.getOrCreateDeviceId(),
      deviceName: deviceStorage.getOrCreateDeviceName(),
    });
  },

  async verifyTwoFactor({ mfaToken, otp }) {
    return apiClient.post(API_ENDPOINTS.AUTH.TWO_FACTOR_VERIFY, {
      mfaToken,
      otp: otp.trim(),
      deviceId: deviceStorage.getOrCreateDeviceId(),
      deviceName: deviceStorage.getOrCreateDeviceName(),
    });
  },

  async enableTwoFactor() {
    return apiClient.post(API_ENDPOINTS.AUTH.TWO_FACTOR_ENABLE, {});
  },

  async confirmEnableTwoFactor({ otp }) {
    return apiClient.post(API_ENDPOINTS.AUTH.TWO_FACTOR_CONFIRM, { otp: otp.trim() });
  },

  async disableTwoFactor({ password, otp }) {
    return apiClient.post(API_ENDPOINTS.AUTH.TWO_FACTOR_DISABLE, {
      ...(password ? { password } : {}),
      ...(otp ? { otp: otp.trim() } : {}),
    });
  },

  /**
   * Schedules soft-deletion of the authenticated user's account (30-day grace period).
   * Matches backend: DELETE /api/v1/auth/account -> authValidation.deleteAccountSchema
   * @param {{ password: string, reason?: string }} payload
   * @returns {Promise<any>}
  */
  async deleteAccount({ password, reason }) {
    return apiClient.delete(API_ENDPOINTS.AUTH.ACCOUNT, {
      data: {
        password,
        ...(reason?.trim() ? { reason: reason.trim() } : {}),
      },
    });
  },
};

export default authApi;