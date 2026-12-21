import { lazy, Suspense, useEffect, useRef } from "react";
import { useTheme } from "@/hooks/useTheme";
import { Spinner } from "./Spinner";
import { cn } from "@/utils/cn";

const LazyEmojiPicker = lazy(() => import("emoji-picker-react"));

/**
 * Controlled OS-native Unicode Emoji Picker popover.
 * Lazy-loads `emoji-picker-react` on demand, syncs with SAMVOX light/dark theme tokens,
 * and dismisses on Escape or click outside. Strictly Unicode emojis (no GIFs/stickers).
 *
 * @param {Object} props
 * @param {(emoji: string) => void} props.onSelect
 * @param {() => void} [props.onClose]
 * @param {'left' | 'right'} [props.align='left']
 * @param {string} [props.className='']
 * @param {number} [props.width=320]
 * @param {number} [props.height=360]
 */
export function EmojiPicker({
  onSelect,
  onClose,
  align = "left",
  className = "",
  width = 320,
  height = 360,
}) {
  const { resolvedTheme } = useTheme();
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        onClose?.();
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose?.();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  return (
    <div
      ref={containerRef}
      className={cn(
        "samvox-emoji-picker relative z-50 overflow-hidden rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-xl w-[min(320px,calc(100vw-1.5rem))] max-w-[calc(100vw-1.5rem)] animate-samvox-modal-in",
        align === "right" ? "origin-bottom-right" : "origin-bottom-left",
        className
      )}
    >
      <Suspense
        fallback={
          <div
            style={{ width: Math.min(width, 320), height }}
            className="flex items-center justify-center bg-[var(--bg-surface)]"
          >
            <Spinner size="md" />
          </div>
        }
      >
        <LazyEmojiPicker
          theme={resolvedTheme === "dark" ? "dark" : "light"}
          emojiStyle="native"
          lazyLoadEmojis={true}
          searchDisabled={false}
          skinTonesDisabled={true}
          previewConfig={{ showPreview: false }}
          width={width}
          height={height}
          onEmojiClick={(emojiData) => {
            if (emojiData?.emoji) {
              onSelect?.(emojiData.emoji);
            }
          }}
        />
      </Suspense>
    </div>
  );
}

export default EmojiPicker;
