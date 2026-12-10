/**
 * Social & Visibility Privacy Settings Panel
 * Maps directly to PATCH /api/v1/settings/privacy and opens BlockedUsersModal.
 */

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ShieldOff, ChevronRight } from "lucide-react";
import { BlockedUsersModal } from "@/features/user/components/BlockedUsersModal";

const VISIBILITY_CHOICES = [
  { value: "everyone", labelKey: "settings.privacy.everyone" },
  { value: "contacts", labelKey: "settings.privacy.contacts" },
  { value: "nobody", labelKey: "settings.privacy.nobody" },
];

const DISAPPEARING_CHOICES = [
  { value: "off", labelKey: "settings.privacy.disappearingOff" },
  { value: "24h", labelKey: "settings.privacy.disappearing24h" },
  { value: "7d", labelKey: "settings.privacy.disappearing7d" },
  { value: "90d", labelKey: "settings.privacy.disappearing90d" },
];

const AUDIENCE_FIELDS = [
  {
    key: "showOnlineStatus",
    labelKey: "settings.privacy.onlineStatus",
    descKey: "settings.privacy.onlineStatusDesc",
  },
  {
    key: "showLastSeen",
    labelKey: "settings.privacy.lastSeen",
    descKey: "settings.privacy.lastSeenDesc",
  },
  {
    key: "profilePhotoVisibility",
    labelKey: "settings.privacy.profilePhoto",
    descKey: "settings.privacy.profilePhotoDesc",
  },
  {
    key: "bioVisibility",
    labelKey: "settings.privacy.bio",
    descKey: "settings.privacy.bioDesc",
  },
  {
    key: "groupInvites",
    labelKey: "settings.privacy.groupInvites",
    descKey: "settings.privacy.groupInvitesDesc",
  },
  {
    key: "messageRequests",
    labelKey: "settings.privacy.messageRequests",
    descKey: "settings.privacy.messageRequestsDesc",
  },
];

export function PrivacySettings({ privacy = {}, onUpdate }) {
  const { t } = useTranslation();
  const [isBlockedOpen, setIsBlockedOpen] = useState(false);

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-bold text-[var(--text-primary)]">
          {t("settings.privacy.title")}
        </h3>
        <p className="text-xs text-[var(--text-muted)] mt-0.5">
          {t("settings.privacy.subtitle")}
        </p>
      </div>

      {/* Audience Selectors */}
      <div className="divide-y divide-[var(--border-subtle)] rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)]">
        {AUDIENCE_FIELDS.map((field) => (
          <div
            key={field.key}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3.5"
          >
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[var(--text-primary)]">
                {t(field.labelKey)}
              </p>
              <p className="text-[11px] text-[var(--text-muted)]">
                {t(field.descKey)}
              </p>
            </div>

            <select
              value={privacy[field.key] || "everyone"}
              onChange={(e) => onUpdate?.({ [field.key]: e.target.value })}
              className="sm:w-40 rounded-xl border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--brand-primary)] shrink-0"
            >
              {VISIBILITY_CHOICES.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {t(opt.labelKey)}
                </option>
              ))}
            </select>
          </div>
        ))}

        {/* Discoverable in Search Toggle */}
        <label className="flex items-center justify-between gap-4 p-3.5 cursor-pointer hover:bg-[var(--bg-subtle)]/40 transition-colors">
          <div>
            <p className="text-xs font-semibold text-[var(--text-primary)]">
              {t("settings.privacy.discoverableInSearch", "Discoverable by Name & Partial Username")}
            </p>
            <p className="text-[11px] text-[var(--text-muted)]">
              {t(
                "settings.privacy.discoverableInSearchDesc",
                "When off, others can only find you using your exact @username or email address."
              )}
            </p>
          </div>
          <input
            type="checkbox"
            checked={Boolean(privacy.discoverableInSearch)}
            onChange={(e) => onUpdate?.({ discoverableInSearch: e.target.checked })}
            className="h-4 w-4 accent-[var(--brand-primary)] cursor-pointer shrink-0"
          />
        </label>

        {/* Read Receipts Toggle */}
        <label className="flex items-center justify-between gap-3 p-3.5 cursor-pointer">
          <div>
            <p className="text-xs font-semibold text-[var(--text-primary)]">
              {t("settings.privacy.readReceipts")}
            </p>
            <p className="text-[11px] text-[var(--text-muted)]">
              {t("settings.privacy.readReceiptsDesc")}
            </p>
          </div>
          <input
            type="checkbox"
            checked={privacy.readReceipts !== false}
            onChange={(e) => onUpdate?.({ readReceipts: e.target.checked })}
            className="h-4 w-4 accent-[var(--brand-primary)] cursor-pointer shrink-0"
          />
        </label>

        {/* Default Disappearing Timer */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3.5">
          <div>
            <p className="text-xs font-semibold text-[var(--text-primary)]">
              {t("settings.privacy.disappearing")}
            </p>
            <p className="text-[11px] text-[var(--text-muted)]">
              {t("settings.privacy.disappearingDesc")}
            </p>
          </div>
          <select
            value={privacy.disappearingMessagesDefault || "off"}
            onChange={(e) =>
              onUpdate?.({ disappearingMessagesDefault: e.target.value })
            }
            className="sm:w-40 rounded-xl border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--brand-primary)] shrink-0"
          >
            {DISAPPEARING_CHOICES.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {t(opt.labelKey)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Blocked Contacts Shortcut */}
      <button
        type="button"
        onClick={() => setIsBlockedOpen(true)}
        className="w-full flex items-center justify-between p-4 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]/50 transition-colors text-left"
      >
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-rose-500/10 text-rose-500">
            <ShieldOff className="w-4 h-4" />
          </div>
          <div>
            <p className="text-xs font-bold text-[var(--text-primary)]">
              {t("settings.privacy.blockedContacts")}
            </p>
            <p className="text-[11px] text-[var(--text-muted)]">
              {t("settings.privacy.blockedContactsDesc")}
            </p>
          </div>
        </div>
        <ChevronRight className="w-4 h-4 text-[var(--text-muted)]" />
      </button>

      <BlockedUsersModal
        isOpen={isBlockedOpen}
        onClose={() => setIsBlockedOpen(false)}
      />
    </div>
  );
}

export default PrivacySettings;