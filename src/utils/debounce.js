// ==================== OLD CODE ====================
// (Empty 0-byte file)

// ==================== NEW CODE ====================
/**
 * Delays invoking `fn` until after `delay` milliseconds have elapsed
 * since the last time the debounced function was invoked.
 *
 * @template {(...args: any[]) => any} T
 * @param {T} fn
 * @param {number} [delay=300]
 * @returns {T & { cancel: () => void }}
 */
export function debounce(fn, delay = 300) {
  let timerId = null;

  function debounced(...args) {
    if (timerId !== null) {
      clearTimeout(timerId);
    }
    timerId = setTimeout(() => {
      timerId = null;
      fn.apply(this, args);
    }, delay);
  }

  debounced.cancel = () => {
    if (timerId !== null) {
      clearTimeout(timerId);
      timerId = null;
    }
  };

  return debounced;
}

export default debounce;