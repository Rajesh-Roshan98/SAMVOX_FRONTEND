/**
 * Timeline Scroll Position & Anchoring Utilities
 * Prevents scroll jumps when prepending older paginated messages and manages smooth bottom-sticking.
 */

/**
 * Checks whether a scrollable container is scrolled near its bottom edge.
 * @param {HTMLElement|null} container
 * @param {number} [threshold=120] - Pixel distance from bottom considered "at bottom"
 * @returns {boolean}
 */
export function isNearBottom(container, threshold = 120) {
  if (!container) return true;
  const { scrollTop, scrollHeight, clientHeight } = container;
  return scrollHeight - scrollTop - clientHeight <= threshold;
}

/**
 * Scrolls a container to its bottom edge.
 * @param {HTMLElement|null} container
 * @param {"smooth"|"auto"|"instant"} [behavior="smooth"]
 */
export function scrollToBottom(container, behavior = "smooth") {
  if (!container) return;
  container.scrollTo({
    top: container.scrollHeight,
    behavior,
  });
}

/**
 * Captures current scroll metrics before prepending older messages at the top of a timeline.
 * @param {HTMLElement|null} container
 * @returns {{ previousScrollHeight: number, previousScrollTop: number }|null}
 */
export function captureScrollSnapshot(container) {
  if (!container) return null;
  return {
    previousScrollHeight: container.scrollHeight,
    previousScrollTop: container.scrollTop,
  };
}

/**
 * Restores visual viewport position after older messages are prepended above existing items.
 * @param {HTMLElement|null} container
 * @param {{ previousScrollHeight: number, previousScrollTop: number }|null} snapshot
 */
export function restoreScrollAfterPrepend(container, snapshot) {
  if (!container || !snapshot) return;
  const heightDelta = container.scrollHeight - snapshot.previousScrollHeight;
  if (heightDelta > 0) {
    container.scrollTop = snapshot.previousScrollTop + heightDelta;
  }
}