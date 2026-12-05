import { useState, useRef, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Smile } from "lucide-react";

const FREQUENT_EMOJIS = [
  "👍", "❤️", "😂", "🔥", "🎉", "👏", "😮", "😢", "🙏", "🚀",
  "💯", "✅", "✨", "🤔", "👀", "🙌", "😊", "🥳", "🤝", "💪"
];

/**
 * @param {Object} props
 * @param {(emoji: string) => void} props.onSelect
 * @param {string} [props.className='']
 * @param {string} [props.buttonClassName='']
 */
export function EmojiPicker({
  onSelect,
  align = "right",
  className = "",
  buttonClassName = "",
}) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} className={`relative inline-block ${className}`}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={t("chat.input.insertEmoji")}
        className={`rounded-lg p-1.5 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--text-primary)] focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--brand-primary)] ${buttonClassName}`}
      >
        <Smile className="h-5 w-5" />
      </button>

      {isOpen && (
        <div
          className={`absolute bottom-full mb-2 z-50 w-60 max-w-[calc(100vw-2rem)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 shadow-xl ${
            align === "left" ? "left-0" : "right-0"
          }`}
        >
          <div className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Quick Reactions
          </div>
          <div className="grid grid-cols-5 gap-1.5">
            {FREQUENT_EMOJIS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => {
                  onSelect(emoji);
                  setIsOpen(false);
                }}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-lg hover:bg-[var(--bg-surface-elevated)] transition-colors"
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default EmojiPicker;