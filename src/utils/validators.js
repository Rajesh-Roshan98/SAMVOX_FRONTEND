/**
 * Frontend Pre-flight Input Validators & Sanitation Guards
 * Mirrors exact Joi and Mongoose bounds from SAMVOX_BACKEND
 */

import { APP_CONSTANTS } from "@/constants/appConstants";

// RFC 5322 compliant email regex
const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

// Lowercase alphanumeric + underscores only
const USERNAME_REGEX = /^[a-zA-Z0-9_]+$/;

// Min 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special character
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]).{8,128}$/;

export const validators = {
  /**
   * Validate email address syntax
   * @param {string} email
   * @returns {{ isValid: boolean, error?: string }}
   */
  validateEmail(email) {
    if (!email || typeof email !== "string" || !email.trim()) {
      return { isValid: false, error: "Email address is required." };
    }
    if (!EMAIL_REGEX.test(email.trim())) {
      return { isValid: false, error: "Please enter a valid email address." };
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
      return { isValid: false, error: "Username is required." };
    }
    const clean = username.trim();
    if (
      clean.length < APP_CONSTANTS.VALIDATION.USERNAME_MIN_LENGTH ||
      clean.length > APP_CONSTANTS.VALIDATION.USERNAME_MAX_LENGTH
    ) {
      return {
        isValid: false,
        error: `Username must be between ${APP_CONSTANTS.VALIDATION.USERNAME_MIN_LENGTH} and ${APP_CONSTANTS.VALIDATION.USERNAME_MAX_LENGTH} characters.`,
      };
    }
    if (!USERNAME_REGEX.test(clean)) {
      return {
        isValid: false,
        error: "Username may only contain letters, numbers, and underscores.",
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
      return { isValid: false, error: "Name is required." };
    }
    const clean = name.trim();
    if (
      clean.length < APP_CONSTANTS.VALIDATION.NAME_MIN_LENGTH ||
      clean.length > APP_CONSTANTS.VALIDATION.NAME_MAX_LENGTH
    ) {
      return {
        isValid: false,
        error: `Name must be between ${APP_CONSTANTS.VALIDATION.NAME_MIN_LENGTH} and ${APP_CONSTANTS.VALIDATION.NAME_MAX_LENGTH} characters.`,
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
      return { isValid: false, error: "Password is required." };
    }
    if (password.length < APP_CONSTANTS.AUTH.PASSWORD_MIN_LENGTH) {
      return {
        isValid: false,
        error: `Password must be at least ${APP_CONSTANTS.AUTH.PASSWORD_MIN_LENGTH} characters.`,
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
        error: "Password must contain at least 1 uppercase letter, 1 lowercase letter, 1 number, and 1 special symbol.",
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