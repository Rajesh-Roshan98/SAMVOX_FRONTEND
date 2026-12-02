/**
 * Frontend Pre-flight Input Validators & Sanitation Guards
 * Mirrors exact Joi and Mongoose bounds from SAMVOX_BACKEND
 */

import { APP_CONSTANTS } from "@/constants/appConstants";
import i18n from "@/i18n";

// Strict RFC-compliant email regex: requires valid user, valid domain, and recognized TLD (mirrors backend)
const STRICT_EMAIL_REGEX =
  /^[a-zA-Z0-9._%+-]+@([a-zA-Z0-9-]+\.)+(com|org|net|edu|gov|mil|info|biz|io|ai|co|app|dev|tech|me|cloud|online|site|live|pro|xyz|store|shop|club|design|team|email|[a-z]{2})$/i;

// Lowercase alphanumeric + underscores only
const USERNAME_REGEX = /^[a-zA-Z0-9_]+$/;

// Strict Password regex: 8-16 chars, mix of letters, numbers, and special characters (mirrors backend)
const PASSWORD_REGEX =
  /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*?&#^()_\-+={}|:;<>,.~`[\]])[A-Za-z\d@$!%*?&#^()_\-+={}|:;<>,.~`[\]]{8,16}$/;

export const validators = {
  /**
   * Validate email address syntax
   * @param {string} email
   * @returns {{ isValid: boolean, error?: string }}
   */
  validateEmail(email) {
    if (!email || typeof email !== "string" || !email.trim()) {
      return { isValid: false, error: i18n.t("validation.emailRequired") };
    }
    if (!STRICT_EMAIL_REGEX.test(email.trim())) {
      return { isValid: false, error: i18n.t("validation.emailInvalid") };
    }
    return { isValid: true };
  },

  /**
   * Validate user handle constraints (3-30 chars, alphanumeric + underscores)
   * @param {string} username
   * @returns {{ isValid: boolean, error?: string }}
   */
  validateUsername(username) {
    if (!username || typeof username !== "string" || !username.trim()) {
      return { isValid: false, error: i18n.t("validation.usernameRequired") };
    }
    const clean = username.trim();
    if (
      clean.length < APP_CONSTANTS.VALIDATION.USERNAME_MIN_LENGTH ||
      clean.length > APP_CONSTANTS.VALIDATION.USERNAME_MAX_LENGTH
    ) {
      return {
        isValid: false,
        error: i18n.t("validation.usernameLength", {
          min: APP_CONSTANTS.VALIDATION.USERNAME_MIN_LENGTH,
          max: APP_CONSTANTS.VALIDATION.USERNAME_MAX_LENGTH,
        }),
      };
    }
    if (!USERNAME_REGEX.test(clean)) {
      return {
        isValid: false,
        error: i18n.t("validation.usernameChars"),
      };
    }
    return { isValid: true };
  },

  /**
   * Validate user full name constraints (2-50 chars)
   * @param {string} name
   * @returns {{ isValid: boolean, error?: string }}
   */
  validateName(name) {
    if (!name || typeof name !== "string" || !name.trim()) {
      return { isValid: false, error: i18n.t("validation.nameRequired") };
    }
    const clean = name.trim();
    if (
      clean.length < APP_CONSTANTS.VALIDATION.NAME_MIN_LENGTH ||
      clean.length > APP_CONSTANTS.VALIDATION.NAME_MAX_LENGTH
    ) {
      return {
        isValid: false,
        error: i18n.t("validation.nameLength", {
          min: APP_CONSTANTS.VALIDATION.NAME_MIN_LENGTH,
          max: APP_CONSTANTS.VALIDATION.NAME_MAX_LENGTH,
        }),
      };
    }
    return { isValid: true };
  },

  /**
   * Validate password complexity criteria
   * @param {string} password
   * @returns {{ isValid: boolean, error?: string }}
   */
  validatePassword(password) {
    if (!password || typeof password !== "string") {
      return { isValid: false, error: i18n.t("validation.passwordRequired") };
    }
    if (password.length < APP_CONSTANTS.AUTH.PASSWORD_MIN_LENGTH) {
      return {
        isValid: false,
        error: i18n.t("validation.passwordMinLength", {
          min: APP_CONSTANTS.AUTH.PASSWORD_MIN_LENGTH,
        }),
      };
    }
    if (password.length > APP_CONSTANTS.AUTH.PASSWORD_MAX_LENGTH) {
      return {
        isValid: false,
        error: `Password cannot exceed ${APP_CONSTANTS.AUTH.PASSWORD_MAX_LENGTH} characters.`,
      };
    }
    if (!PASSWORD_REGEX.test(password)) {
      return {
        isValid: false,
        error: "Password must be 8-16 characters and contain a mix of letters, numbers, and special characters.",
      };
    }
    return { isValid: true };
  },

  /**
   * Validate 6-digit numeric OTP code
   * @param {string} otp
   * @returns {{ isValid: boolean, error?: string }}
   */
  validateOtp(otp) {
    if (!otp || typeof otp !== "string") {
      return { isValid: false, error: "Verification code is required." };
    }
    const clean = otp.trim();
    if (clean.length !== APP_CONSTANTS.AUTH.OTP_LENGTH || !/^\d+$/.test(clean)) {
      return {
        isValid: false,
        error: `Verification code must be exactly ${APP_CONSTANTS.AUTH.OTP_LENGTH} numeric digits.`,
      };
    }
    return { isValid: true };
  },

  /**
   * Validate outgoing chat message content
   * @param {string} text
   * @returns {{ isValid: boolean, error?: string }}
   */
  validateMessageContent(text) {
    if (!text || typeof text !== "string" || !text.trim()) {
      return { isValid: false, error: "Message cannot be empty." };
    }
    if (text.length > APP_CONSTANTS.VALIDATION.MESSAGE_MAX_LENGTH) {
      return {
        isValid: false,
        error: `Message cannot exceed ${APP_CONSTANTS.VALIDATION.MESSAGE_MAX_LENGTH} characters.`,
      };
    }
    return { isValid: true };
  },

  /**
   * Validate group community title length
   * @param {string} name
   * @returns {{ isValid: boolean, error?: string }}
   */
  validateGroupName(name) {
    if (!name || typeof name !== "string" || !name.trim()) {
      return { isValid: false, error: "Group name is required." };
    }
    const clean = name.trim();
    if (
      clean.length < APP_CONSTANTS.GROUP.MIN_NAME_LENGTH ||
      clean.length > APP_CONSTANTS.GROUP.MAX_NAME_LENGTH
    ) {
      return {
        isValid: false,
        error: `Group name must be between ${APP_CONSTANTS.GROUP.MIN_NAME_LENGTH} and ${APP_CONSTANTS.GROUP.MAX_NAME_LENGTH} characters.`,
      };
    }
    return { isValid: true };
  },
};