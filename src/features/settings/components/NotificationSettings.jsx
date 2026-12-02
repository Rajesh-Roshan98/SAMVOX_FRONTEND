/**
 * Alert, Sound & Email Digest Notification Settings Panel
 * Maps directly to PATCH /api/v1/settings/notifications.
 */

const NOTIFICATION_TOGGLES = [
  {
    key: "pushNotifications",
    labelKey: "settings.notifications.pushNotifications",
    descKey: "settings.notifications.pushNotificationsDesc",
  },
  {
    key: "messageNotifications",
    labelKey: "settings.notifications.messageNotifications",
    descKey: "settings.notifications.messageNotificationsDesc",
  },
  {
    key: "groupNotifications",
    labelKey: "settings.notifications.groupNotifications",
    descKey: "settings.notifications.groupNotificationsDesc",
  },
  {
    key: "mentionNotifications",
    labelKey: "settings.notifications.mentionNotifications",
    descKey: "settings.notifications.mentionNotificationsDesc",
  },
  {
    key: "sound",
    labelKey: "settings.notifications.sound",
    descKey: "settings.notifications.soundDesc",
  },
  {
    key: "showPreview",
    labelKey: "settings.notifications.showPreview",
    descKey: "settings.notifications.showPreviewDesc",
  },
  {
    key: "securityAlerts",
    labelKey: "settings.notifications.securityAlerts",
    descKey: "settings.notifications.securityAlertsDesc",
  },
  {
    key: "emailNotifications",
    labelKey: "settings.notifications.emailNotifications",
    descKey: "settings.notifications.emailNotificationsDesc",
  },
  {
    key: "reEngagementEmails",
    labelKey: "settings.notifications.reEngagementEmails",
    descKey: "settings.notifications.reEngagementEmailsDesc",
  },
];

import { useTranslation } from "react-i18next";

export function NotificationSettings({ notifications = {}, onUpdate }) {
  const { t } = useTranslation();

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-bold text-[var(--text-primary)]">
          {t("settings.notifications.title")}
        </h3>
        <p className="text-xs text-[var(--text-muted)] mt-0.5">
          {t("settings.notifications.subtitle")}
        </p>
      </div>

      <div className="divide-y divide-[var(--border-subtle)] rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)]">
        {NOTIFICATION_TOGGLES.map((item) => (
          <label
            key={item.key}
            className="flex items-center justify-between gap-3 p-3.5 cursor-pointer hover:bg-[var(--bg-subtle)]/40 transition-colors"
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
              checked={notifications[item.key] !== false}
              onChange={(e) => onUpdate?.({ [item.key]: e.target.checked })}
              className="h-4 w-4 accent-[var(--brand-primary)] cursor-pointer shrink-0"
            />
          </label>
        ))}
      </div>
    </div>
  );
}

export default NotificationSettings;