/**
 * Pure Authentication & Token Helpers
 * Provides client-side JWT payload inspection, field detection, and password heuristics.
 */

import { validators } from "@/utils/validators";

/**
 * Decodes the payload section of a JSON Web Token without external libraries.
 * @param {string} token
 * @returns {Record<string, any>|null}
 */
export function decodeJwt(token) {
  if (!token || typeof token !== "string") return null;

  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;

    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );

    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
}

/**
 * Checks whether an in-memory access token has expired or is nearing expiration.
 * @param {string} token
 * @param {number} [bufferSeconds=15] - Margin of error window
 * @returns {boolean}
 */
export function isTokenExpired(token, bufferSeconds = 15) {
  const decoded = decodeJwt(token);
  if (!decoded || !decoded.exp) return true;

  const currentTime = Math.floor(Date.now() / 1000);
  return decoded.exp <= currentTime + bufferSeconds;
}

/**
 * Detects whether the input identifier matches an email address format or a username.
 * @param {string} identifier
 * @returns {'email' | 'username'}
 */
export function detectIdentifierType(identifier = "") {
  return validators.validateEmail(identifier.trim()).isValid ? "email" : "username";
}

/**
 * Evaluates password complexity for user creation/reset.
 * Backend requires 8 to 16 characters.
 * @param {string} password
 * @returns {{
 *   score: number,
 *   hasMinLength: boolean,
 *   hasUpperCase: boolean,
 *   hasLowerCase: boolean,
 *   hasNumber: boolean,
 *   hasSpecial: boolean
 * }}
 */
export function evaluatePasswordStrength(password = "") {
  const hasMinLength = password.length >= 8 && password.length <= 16;
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);

  let score = 0;
  if (hasMinLength) score += 1;
  if (hasUpperCase && hasLowerCase) score += 1;
  if (hasNumber) score += 1;
  if (hasSpecial) score += 1;

  return {
    score, // 0 to 4
    hasMinLength,
    hasUpperCase,
    hasLowerCase,
    hasNumber,
    hasSpecial,
  };
}