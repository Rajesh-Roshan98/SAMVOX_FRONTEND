/**
 * Social & Visibility Privacy Settings Panel
 * Maps directly to PATCH /api/v1/settings/privacy and opens BlockedUsersModal.
 */

import { useState } from "react";
import { ShieldOff, ChevronRight } from "lucide-react";
import { BlockedUsersModal } from "@/features/user/components/BlockedUsersModal";

const VISIBILITY_CHOICES = [
  { value: "everyone", label: "Everyone" },
  { value: "contacts", label: "My Contacts" },
  { value: "nobody", label: "Nobody" },
];

const DISAPPEARING_CHOICES = [
  { value: "off", label: "Off" },
  { value: "24h", label: "24 Hours" },
  { value: "7d", label: "7 Days" },
  { value: "90d", label: "90 Days" },
];

const AUDIENCE_FIELDS = [
  {
    key: "showOnlineStatus",
    label: "Online Status",
    description: "Control who can see when you are actively online",
  },
  {
    key: "showLastSeen",
    label: "Last Seen Timestamp",
    description: "Control who can view your last active timestamp",
  },
  {
    key: "profilePhotoVisibility",
    label: "Profile Photo",
    description: "Control who can view your profile avatar",
  },
  {
    key: "bioVisibility",
    label: "About & Bio",
    description: "Control who can read your profile bio",
  },
  {
    key: "groupInvites",
    label: "Group Invitations",
    description: "Control who can add you directly to group communities",
  },
  {
    key: "messageRequests",
    label: "Direct Message Requests",
    description: "Control who can initiate new 1-on-1 conversations with you",
  },
];

export function PrivacySettings({ privacy = {}, onUpdate }) {
  const [isBlockedOpen, setIsBlockedOpen] = useState(false);

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-bold text-[var(--text-primary)]">
          Privacy & Visibility
        </h3>
        <p className="text-xs text-[var(--text-muted)] mt-0.5">
          Manage who can see your personal information, presence, and read receipts.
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
                {field.label}
              </p>
              <p className="text-[11px] text-[var(--text-muted)]">
                {field.description}
              </p>
            </div>

            <select
              value={privacy[field.key] || "everyone"}
              onChange={(e) => onUpdate?.({ [field.key]: e.target.value })}
              className="sm:w-40 rounded-xl border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--brand-primary)] shrink-0"
            >
              {VISIBILITY_CHOICES.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        ))}

        {/* Read Receipts Toggle */}
        <label className="flex items-center justify-between gap-3 p-3.5 cursor-pointer">
          <div>
            <p className="text-xs font-semibold text-[var(--text-primary)]">
              Read Receipts
            </p>
            <p className="text-[11px] text-[var(--text-muted)]">
              Send blue double-ticks when you read incoming messages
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
              Default Disappearing Messages
            </p>
            <p className="text-[11px] text-[var(--text-muted)]">
              Automatically apply message expiration to new chats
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
                {opt.label}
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
              Blocked Contacts
            </p>
            <p className="text-[11px] text-[var(--text-muted)]">
              Review and unblock restricted accounts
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