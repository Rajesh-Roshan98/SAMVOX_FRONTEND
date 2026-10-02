/**
 * Date, Clock & Activity Formatting Utilities
 * Standardizes timestamp display across inboxes, message timelines, and hardware sessions.
 */

/**
 * Formats a message timestamp into clock time (e.g., "10:42 AM" or "22:42")
 * @param {string|number|Date} dateInput
 * @param {boolean} [use24Hour=false]
 * @returns {string}
 */
export function formatMessageTime(dateInput, use24Hour = false) {
  if (!dateInput) return "";
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    hour12: !use24Hour,
  });
}

/**
 * Formats an inbox preview timestamp for conversation rows:
 * - Same day: "10:45 AM"
 * - Yesterday: "Yesterday"
 * - Past 6 days: Day name (e.g. "Tuesday")
 * - Older: "DD/MM/YYYY"
 * @param {string|number|Date} dateInput
 * @returns {string}
 */
export function formatChatTimestamp(dateInput) {
  if (!dateInput) return "";
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return "";

  const now = new Date();
  const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));

  // Same day
  if (now.toDateString() === date.toDateString()) {
    return formatMessageTime(date);
  }

  // Yesterday
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (yesterday.toDateString() === date.toDateString()) {
    return "Yesterday";
  }

  // Within past week
  if (diffDays < 7) {
    return date.toLocaleDateString([], { weekday: "short" });
  }

  // Standard date formatting
  return date.toLocaleDateString([], {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

/**
 * Evaluates whether two dates belong to the same calendar day (for timeline separator pills)
 * @param {string|number|Date} date1
 * @param {string|number|Date} date2
 * @returns {boolean}
 */
export function isSameDay(date1, date2) {
  if (!date1 || !date2) return false;
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  if (Number.isNaN(d1.getTime()) || Number.isNaN(d2.getTime())) return false;

  return (
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate()
  );
}

/**
 * Returns human-readable relative time for device sessions and contact presence
 * @param {string|number|Date} dateInput
 * @returns {string}
 */
export function formatSessionActivity(dateInput) {
  if (!dateInput) return "Unknown";
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return "Unknown";

  const diffMs = Date.now() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHours = Math.floor(diffMin / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSec < 60) return "Active now";
  if (diffMin === 1) return "Active 1 minute ago";
  if (diffMin < 60) return `Active ${diffMin} minutes ago`;
  if (diffHours === 1) return "Active 1 hour ago";
  if (diffHours < 24) return `Active ${diffHours} hours ago`;
  if (diffDays === 1) return "Active yesterday";
  return `Active ${diffDays} days ago`;
}

/**
 * Formats countdown seconds into MM:SS for OTP cooldown buttons
 * @param {number} totalSeconds
 * @returns {string}
 */
export function formatCooldownTimer(totalSeconds) {
  if (!totalSeconds || totalSeconds <= 0) return "00:00";
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}