/**
 * Messaging Behavior & Media Auto-Download Settings Panel
 * Maps directly to PATCH /api/v1/settings/chat.
 */

const CHAT_BEHAVIOR_TOGGLES = [
  {
    key: "enterToSend",
    labelKey: "settings.chat.enterToSend",
    descKey: "settings.chat.enterToSendDesc",
    defaultValue: false,
  },
  {
    key: "typingIndicators",
    labelKey: "settings.chat.typingIndicators",
    descKey: "settings.chat.typingIndicatorsDesc",
    defaultValue: true,
  },
  {
    key: "linkPreview",
    labelKey: "settings.chat.linkPreview",
    descKey: "settings.chat.linkPreviewDesc",
    defaultValue: true,
  },
];

const AUTO_DOWNLOAD_TOGGLES = [
  { key: "autoDownloadImages", labelKey: "settings.chat.autoDownloadImages" },
  { key: "autoDownloadVideos", labelKey: "settings.chat.autoDownloadVideos" },
  { key: "autoDownloadAudio", labelKey: "settings.chat.autoDownloadAudio" },
  { key: "autoDownloadDocuments", labelKey: "settings.chat.autoDownloadDocuments" },
];

import { useTranslation } from "react-i18next";

export function ChatSettings({ chat = {}, onUpdate }) {
  const { t } = useTranslation();

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-bold text-[var(--text-primary)]">
          {t("settings.chat.title")}
        </h3>
        <p className="text-xs text-[var(--text-muted)] mt-0.5">
          {t("settings.chat.subtitle")}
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
                {t(item.labelKey)}
              </p>
              <p className="text-[11px] text-[var(--text-muted)]">
                {t(item.descKey)}
              </p>
            </div>
            <input
              type="checkbox"
              checked={
                typeof chat[item.key] === "boolean"
                  ? chat[item.key]
                  : item.defaultValue
              }
              onChange={(e) => onUpdate?.({ [item.key]: e.target.checked })}
              className="h-4 w-4 accent-[var(--brand-primary)] cursor-pointer shrink-0"
            />
          </label>
        ))}

        {/* Font Size Selector */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3.5">
          <div>
            <p className="text-xs font-semibold text-[var(--text-primary)]">
              {t("settings.chat.textSize")}
            </p>
            <p className="text-[11px] text-[var(--text-muted)]">
              {t("settings.chat.textSizeDesc")}
            </p>
          </div>
          <select
            value={chat.fontSize || "medium"}
            onChange={(e) => onUpdate?.({ fontSize: e.target.value })}
            className="sm:w-36 rounded-xl border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--brand-primary)] shrink-0"
          >
            <option value="small">{t("settings.chat.fontSizes.small")}</option>
            <option value="medium">{t("settings.chat.fontSizes.medium")}</option>
            <option value="large">{t("settings.chat.fontSizes.large")}</option>
          </select>
        </div>
      </div>

      {/* Media Auto-Download */}
      <div className="space-y-2.5">
        <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
          {t("settings.chat.autoDownload")}
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {AUTO_DOWNLOAD_TOGGLES.map((item) => (
            <label
              key={item.key}
              className="flex items-center justify-between p-3 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] text-xs cursor-pointer"
            >
              <span className="font-medium text-[var(--text-primary)]">
                {t(item.labelKey)}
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