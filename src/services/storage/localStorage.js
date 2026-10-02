/**
 * Safe Browser LocalStorage Wrapper
 * Protects against QuotaExceededError and private-mode SecurityErrors.
 */

const STORAGE_PREFIX = "samvox_";

export const STORAGE_KEYS = Object.freeze({
  THEME: `${STORAGE_PREFIX}theme`,
  DEVICE_ID: `${STORAGE_PREFIX}device_id`,
  DEVICE_NAME: `${STORAGE_PREFIX}device_name`,
  LANGUAGE: `${STORAGE_PREFIX}language`,
});

/**
 * Validates if window.localStorage is accessible and writable in the current runtime.
 */
function isStorageAvailable() {
  try {
    const testKey = `${STORAGE_PREFIX}test__`;
    window.localStorage.setItem(testKey, testKey);
    window.localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

export const localStorageService = {
  /**
   * Safely retrieve and parse a JSON or primitive value from LocalStorage.
   * @param {string} key
   * @param {any} defaultValue
   * @returns {any}
   */
  getItem(key, defaultValue = null) {
    if (!isStorageAvailable()) return defaultValue;
    try {
      const item = window.localStorage.getItem(key);
      if (item === null) return defaultValue;
      return JSON.parse(item);
    } catch {
      // Fallback for raw non-JSON strings
      return window.localStorage.getItem(key) || defaultValue;
    }
  },

  /**
   * Safely serialize and store a value into LocalStorage.
   * @param {string} key
   * @param {any} value
   * @returns {boolean}
   */
  setItem(key, value) {
    if (!isStorageAvailable()) return false;
    try {
      const serialized = typeof value === "string" ? value : JSON.stringify(value);
      window.localStorage.setItem(key, serialized);
      return true;
    } catch {
      return false;
    }
  },

  /**
   * Safely remove a specific key from LocalStorage.
   * @param {string} key
   */
  removeItem(key) {
    if (!isStorageAvailable()) return;
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Ignore private-mode exceptions on delete
    }
  },

  /**
   * Purges all application-specific keys while leaving foreign items intact.
   */
  clear() {
    if (!isStorageAvailable()) return;
    try {
      const keysToRemove = [];
      for (let i = 0; i < window.localStorage.length; i += 1) {
        const key = window.localStorage.key(i);
        if (key && key.startsWith(STORAGE_PREFIX)) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach((key) => window.localStorage.removeItem(key));
    } catch {
      // Ignore clear errors
    }
  },
};