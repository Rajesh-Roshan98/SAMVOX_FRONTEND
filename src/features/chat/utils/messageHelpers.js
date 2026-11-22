/**
 * Pure Timeline & Message Grouping Utilities
 * Handles date divider labeling, consecutive sender clustering, and delivery state resolution.
 */

import { formatDate } from "@/utils/dateUtils";

const CLUSTER_WINDOW_MS = 3 * 60 * 1000; // 3 minutes

/**
 * Normalizes message ID across optimistic temp IDs, Mapper `id`, and raw `_id`.
 */
export function getMessageId(message) {
  return message?.id || message?._id || message?.tempId || null;
}

/**
 * Checks whether a message was sent by the currently authenticated user.
 */
export function isOwnMessage(message, currentUserId) {
  if (!message || !currentUserId) return false;
  const senderId =
    message.senderId ||
    message.sender?.id ||
    message.sender?._id ||
    (typeof message.sender === "string" ? message.sender : null);

  return Boolean(senderId && senderId.toString() === currentUserId.toString());
}

/**
 * Resolves unified delivery status for SeenStatus ticks.
 * @returns {"sending" | "failed" | "sent" | "delivered" | "seen"}
 */
export function resolveMessageDeliveryState(message) {
  if (!message) return "sent";
  if (message._optimisticStatus === "sending") return "sending";
  if (message._optimisticStatus === "failed") return "failed";

  const statusObj = message.status || {};
  if (statusObj.seen || (Array.isArray(message.seenBy) && message.seenBy.length > 0)) {
    return "seen";
  }
  if (
    statusObj.delivered ||
    (Array.isArray(message.deliveredTo) && message.deliveredTo.length > 0)
  ) {
    return "delivered";
  }
  return "sent";
}

/**
 * Formats calendar day key (YYYY-MM-DD) for grouping messages by date.
 */
function getCalendarDayKey(dateInput) {
  const d = new Date(dateInput || Date.now());
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

/**
 * Formats human-readable date pill labels ("Today", "Yesterday", or full date).
 */
export function formatDateDividerLabel(dateInput) {
  const target = new Date(dateInput || Date.now());
  const now = new Date();

  const targetKey = getCalendarDayKey(target);
  const todayKey = getCalendarDayKey(now);

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const yesterdayKey = getCalendarDayKey(yesterday);

  if (targetKey === todayKey) return "Today";
  if (targetKey === yesterdayKey) return "Yesterday";
  return formatDate(target);
}

/**
 * Annotates chronological messages with date dividers and consecutive sender clustering metadata.
 * @param {Array} messages - Chronologically ordered (oldest -> newest)
 * @param {string} currentUserId
 */
export function groupMessagesWithMetadata(messages = [], currentUserId) {
  if (!Array.isArray(messages) || messages.length === 0) return [];

  return messages.map((msg, idx) => {
    const prev = idx > 0 ? messages[idx - 1] : null;
    const next = idx < messages.length - 1 ? messages[idx + 1] : null;

    const currentDayKey = getCalendarDayKey(msg.createdAt);
    const prevDayKey = prev ? getCalendarDayKey(prev.createdAt) : null;
    const nextDayKey = next ? getCalendarDayKey(next.createdAt) : null;

    const showDateDivider = currentDayKey !== prevDayKey;
    const dateLabel = showDateDivider ? formatDateDividerLabel(msg.createdAt) : null;

    const own = isOwnMessage(msg, currentUserId);
    const msgSenderId = msg.senderId || msg.sender?.id || msg.sender?._id;
    const prevSenderId = prev ? prev.senderId || prev.sender?.id || prev.sender?._id : null;
    const nextSenderId = next ? next.senderId || next.sender?.id || next.sender?._id : null;

    const prevTimeDiff = prev
      ? Math.abs(new Date(msg.createdAt || 0) - new Date(prev.createdAt || 0))
      : Infinity;
    const nextTimeDiff = next
      ? Math.abs(new Date(next.createdAt || 0) - new Date(msg.createdAt || 0))
      : Infinity;

    const isSameAsPrev =
      !showDateDivider &&
      prevSenderId &&
      msgSenderId &&
      prevSenderId.toString() === msgSenderId.toString() &&
      prevTimeDiff <= CLUSTER_WINDOW_MS;

    const isSameAsNext =
      nextDayKey === currentDayKey &&
      nextSenderId &&
      msgSenderId &&
      nextSenderId.toString() === msgSenderId.toString() &&
      nextTimeDiff <= CLUSTER_WINDOW_MS;

    return {
      ...msg,
      _meta: {
        isOwn: own,
        showDateDivider,
        dateLabel,
        isFirstInCluster: !isSameAsPrev,
        isLastInCluster: !isSameAsNext,
      },
    };
  });
}

/**
 * Resolves a quoted reply message object from the loaded timeline list if `replyTo` is an ID.
 */
export function findRepliedMessage(replyTo, allMessages = []) {
  if (!replyTo) return null;
  if (typeof replyTo === "object") return replyTo;
  return allMessages.find((m) => getMessageId(m) === replyTo.toString()) || null;
}