/**
 * Application Runtime Telemetry & Console Logger
 * Suppresses sensitive tokens, payloads, and verbose debug logs in production.
 */

const IS_PROD = import.meta.env.MODE === "production";

/**
 * Format logger prefix with timestamp and namespace
 * @param {string} level 
 * @param {string} namespace 
 * @returns {string}
 */
const formatPrefix = (level, namespace) => {
  const timestamp = new Date().toISOString();
  return `[${timestamp}] [${level.toUpperCase()}]${namespace ? ` [${namespace}]` : ""}:`;
};

const logger = {
  /**
   * Log development-only debug messages.
   * @param {string} namespace - Module or feature scope (e.g. "Socket", "Auth")
   * @param {string} message - Primary log description
   * @param {...any} args - Supplementary debug data
   */
  debug(namespace, message, ...args) {
    if (IS_PROD) return;
    console.debug(
      `%c${formatPrefix("DEBUG", namespace)}`,
      "color: #94a3b8; font-weight: bold;",
      message,
      ...args
    );
  },

  /**
   * Informational milestone logs.
   * @param {string} namespace
   * @param {string} message
   * @param {...any} args
   */
  info(namespace, message, ...args) {
    if (IS_PROD) return;
    console.info(
      `%c${formatPrefix("INFO", namespace)}`,
      "color: #38bdf8; font-weight: bold;",
      message,
      ...args
    );
  },

  /**
   * Warning conditions that do not halt operation.
   * @param {string} namespace
   * @param {string} message
   * @param {...any} args
   */
  warn(namespace, message, ...args) {
    console.warn(
      `%c${formatPrefix("WARN", namespace)}`,
      "color: #f59e0b; font-weight: bold;",
      message,
      ...args
    );
  },

  /**
   * Critical failures and network exceptions.
   * @param {string} namespace
   * @param {string} message
   * @param {Error|any} error
   * @param {Record<string, any>} [context]
   */
  error(namespace, message, error, context = {}) {
    // Sanitizes any stray authorization headers before outputting to console
    const safeContext = { ...context };
    if (safeContext.headers?.Authorization) {
      safeContext.headers.Authorization = "[REDACTED]";
    }

    console.error(
      `%c${formatPrefix("ERROR", namespace)}`,
      "color: #ef4444; font-weight: bold;",
      message,
      error?.message || error,
      safeContext
    );
  },
};

// ================= EXPORTS =================
export { logger };