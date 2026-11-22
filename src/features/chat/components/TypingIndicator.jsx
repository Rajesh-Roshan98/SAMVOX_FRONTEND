/**
 * Live Animated Typing Indicator Bubble
 * Reads chatStore.typingByChat[targetId] and displays animated bouncing dots.
 */

import { chatStore } from "../store/chatStore";

export function TypingIndicator({ targetId, isGroupChat = false }) {
  const typingUsers = chatStore((state) => state.typingByChat[targetId]);

  if (!Array.isArray(typingUsers) || typingUsers.length === 0) {
    return null;
  }

  let label = "Typing";
  if (isGroupChat) {
    if (typingUsers.length === 1) {
      label = `${typingUsers[0].name || "Someone"} is typing`;
    } else if (typingUsers.length === 2) {
      label = `${typingUsers[0].name} and ${typingUsers[1].name} are typing`;
    } else {
      label = `${typingUsers.length} people are typing`;
    }
  }

  return (
    <div
      className="flex items-center gap-2 px-4 py-1.5"
      role="status"
      aria-live="polite"
    >
      <div className="inline-flex items-center gap-2 px-3 py-2 rounded-2xl rounded-bl-xs bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-2xs">
        <div className="flex items-center gap-1" aria-hidden="true">
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--brand-primary)] animate-bounce [animation-delay:-0.3s]" />
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--brand-primary)] animate-bounce [animation-delay:-0.15s]" />
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--brand-primary)] animate-bounce" />
        </div>
        {isGroupChat && (
          <span className="text-[11px] font-medium text-[var(--text-muted)]">
            {label}
          </span>
        )}
      </div>
    </div>
  );
}

export default TypingIndicator;