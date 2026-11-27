/**
 * Alert, Sound & Email Digest Notification Settings Panel
 * Maps directly to PATCH /api/v1/settings/notifications.
 */

const NOTIFICATION_TOGGLES = [
  {
    key: "pushNotifications",
    label: "Push Notifications",
    description: "Receive real-time desktop and browser alerts",
  },
  {
    key: "messageNotifications",
    label: "Direct Message Alerts",
    description: "Notify when a contact sends you a direct message",
  },
  {
    key: "groupNotifications",
    label: "Group Activity Alerts",
    description: "Notify on new messages in your group communities",
  },
  {
    key: "mentionNotifications",
    label: "Mentions & Replies",
    description: "Always alert when someone @mentions you or replies to your message",
  },
  {
    key: "sound",
    label: "In-App Notification Sounds",
    description: "Play audio chimes for incoming alerts",
  },
  {
    key: "showPreview",
    label: "Message Previews",
    description: "Show sender name and message snippet inside notification banners",
  },
  {
    key: "securityAlerts",
    label: "Security & Login Alerts",
    description: "Receive alerts on unrecognized device sign-ins and password changes",
  },
  {
    key: "emailNotifications",
    label: "Email Notifications",
    description: "Receive important account updates via email",
  },
  {
    key: "reEngagementEmails",
    label: "Weekly Activity Digest",
    description: "Receive a summary email if you have unread messages while away",
  },
];

export function NotificationSettings({ notifications = {}, onUpdate }) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-bold text-[var(--text-primary)]">
          Notifications & Sounds
        </h3>
        <p className="text-xs text-[var(--text-muted)] mt-0.5">
          Control how and when SAMVOX alerts you about messages, mentions, and security events.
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
                {item.label}
              </p>
              <p className="text-[11px] text-[var(--text-muted)]">
                {item.description}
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