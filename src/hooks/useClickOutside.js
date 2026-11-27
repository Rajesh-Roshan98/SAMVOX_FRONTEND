/**
 * Outside Click & Escape Key Dismissal Hook
 * Closes popovers, dropdowns, and contextual menus when clicking outside the target ref
 * or pressing the Escape key.
 */

import { useEffect, useRef } from "react";

/**
 * @param {import("react").RefObject<HTMLElement>} ref
 * @param {(event: MouseEvent | TouchEvent | KeyboardEvent) => void} handler
 * @param {boolean} [enabled=true]
 */
export function useClickOutside(ref, handler, enabled = true) {
  const savedHandler = useRef(handler);

  useEffect(() => {
    savedHandler.current = handler;
  }, [handler]);

  useEffect(() => {
    if (!enabled) return;

    const handlePointerDown = (event) => {
      const el = ref?.current;
      if (!el || el.contains(event.target)) return;
      savedHandler.current?.(event);
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        savedHandler.current?.(event);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown, { passive: true });
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [ref, enabled]);
}

export default useClickOutside;