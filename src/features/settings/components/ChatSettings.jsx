/**
 * Messaging Behavior & Media Auto-Download Settings Panel
 * Maps directly to PATCH /api/v1/settings/chat.
 */

const CHAT_BEHAVIOR_TOGGLES = [
  {
    key: "enterToSend",
    label: "Enter Key Sends Message",
    description: "Press Enter to send immediately (Shift + Enter inserts a new line)",
  },
  {
    key: "typingIndicators",
    label: "Typing Indicators",
    description: "Share when you are actively typing in a conversation",
  },
  {
    key: "linkPreview",
    label: "Rich Link Previews",
    description: "Generate title and thumbnail previews for shared URLs",
  },
];

const AUTO_DOWNLOAD_TOGGLES = [
  { key: "autoDownloadImages", label: "Images & Photos" },
  { key: "autoDownloadVideos", label: "Videos" },
  { key: "autoDownloadAudio", label: "Voice Notes & Audio" },
  { key: "autoDownloadDocuments", label: "Documents & Files" },
];

export function ChatSettings({ chat = {}, onUpdate }) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-bold text-[var(--text-primary)]">
          Chats & Media
        </h3>
        <p className="text-xs text-[var(--text-muted)] mt-0.5">
          Configure keyboard behavior, typography scale, and automatic media downloads.
        </p>
      </div>

      {/* Behavior Toggles */}
      <div className="divide-y divide-[var(--border-subtle)] rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)]">
        {CHAT_BEHAVIOR_TOGGLES.map((item) => (
          <label
            key={item.key}
            className="flex items-center justify-between gap-3 p-3.5 cursor-pointer"
          >
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[var(--text-primary)]">
                {item.label}
              </p>
              <p className="text-[11px] text-[var(--text-muted)]">
                {item.description}
              </p>
            </div>
            <input
              type="checkbox"
              checked={chat[item.key] !== false}
              onChange={(e) => onUpdate?.({ [item.key]: e.target.checked })}
              className="h-4 w-4 accent-[var(--brand-primary)] cursor-pointer shrink-0"
            />
          </label>
        ))}

        {/* Font Size Selector */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3.5">
          <div>
            <p className="text-xs font-semibold text-[var(--text-primary)]">
              Message Text Size
            </p>
            <p className="text-[11px] text-[var(--text-muted)]">
              Adjust bubble typography density across chat timelines
            </p>
          </div>
          <select
            value={chat.fontSize || "medium"}
            onChange={(e) => onUpdate?.({ fontSize: e.target.value })}
            className="sm:w-36 rounded-xl border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--brand-primary)] shrink-0"
          >
            <option value="small">Small</option>
            <option value="medium">Medium</option>
            <option value="large">Large</option>
          </select>
        </div>
      </div>

      {/* Media Auto-Download */}
      <div className="space-y-2.5">
        <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
          Media Auto-Download
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {AUTO_DOWNLOAD_TOGGLES.map((item) => (
            <label
              key={item.key}
              className="flex items-center justify-between p-3 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] text-xs cursor-pointer"
            >
              <span className="font-medium text-[var(--text-primary)]">
                {item.label}
              </span>
              <input
                type="checkbox"
                checked={Boolean(chat[item.key])}
                onChange={(e) => onUpdate?.({ [item.key]: e.target.checked })}
                className="h-4 w-4 accent-[var(--brand-primary)] cursor-pointer"
              />
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}

export default ChatSettings;