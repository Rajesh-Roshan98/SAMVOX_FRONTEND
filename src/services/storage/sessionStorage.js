/**
 * Safe Browser SessionStorage Wrapper
 * Manages tab-scoped, ephemeral state that purges when the browser window closes.
 */

const SESSION_PREFIX = "samvox_session_";

export const SESSION_KEYS = Object.freeze({
  REDIRECT_PATH: `${SESSION_PREFIX}redirect_path`,
  OTP_COOLDOWN_TIMESTAMP: `${SESSION_PREFIX}otp_cooldown_ts`,
  ACTIVE_DRAFT_PREFIX: `${SESSION_PREFIX}draft_`,
});

/**
 * Validates if window.sessionStorage is accessible in the current runtime.
 */
function isSessionStorageAvailable() {
  try {
    const testKey = `${SESSION_PREFIX}test__`;
    window.sessionStorage.setItem(testKey, testKey);
    window.sessionStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

export const sessionStorageService = {
  /**
   * Safely retrieve and parse a JSON or primitive value from SessionStorage.
   * @param {string} key
   * @param {any} defaultValue
   * @returns {any}
   */
  getItem(key, defaultValue = null) {
    if (!isSessionStorageAvailable()) return defaultValue;
    try {
      const item = window.sessionStorage.getItem(key);
      if (item === null) return defaultValue;
      return JSON.parse(item);
    } catch {
      return window.sessionStorage.getItem(key) || defaultValue;
    }
  },

  /**
   * Safely serialize and store a value into SessionStorage.
   * @param {string} key
   * @param {any} value
   * @returns {boolean}
   */
  setItem(key, value) {
    if (!isSessionStorageAvailable()) return false;
    try {
      const serialized = typeof value === "string" ? value : JSON.stringify(value);
      window.sessionStorage.setItem(key, serialized);
      return true;
    } catch {
      return false;
    }
  },

  /**
   * Safely remove an item from SessionStorage.
   * @param {string} key
   */
  removeItem(key) {
    if (!isSessionStorageAvailable()) return;
    try {
      window.sessionStorage.removeItem(key);
    } catch {
      // Ignore deletion errors in restricted modes
    }
  },

  /**
   * Purges all application-specific session storage keys.
   */
  clear() {
    if (!isSessionStorageAvailable()) return;
    try {
      const keysToRemove = [];
      for (let i = 0; i < window.sessionStorage.length; i += 1) {
        const key = window.sessionStorage.key(i);
        if (key && key.startsWith(SESSION_PREFIX)) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach((key) => window.sessionStorage.removeItem(key));
    } catch {
      // Ignore clear errors
    }
  },
};