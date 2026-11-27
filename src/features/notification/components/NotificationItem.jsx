/**
 * Individual Notification Row Item
 * Displays category/sender visuals, title, body, relative timestamp,
 * deep-link click navigation, mark-as-read action, and delete button.
 */

import {
  MessageSquare,
  Users,
  ShieldAlert,
  Bell,
  Check,
  Trash2,
} from "lucide-react";
import { Avatar } from "@/components/common/Avatar";
import { formatRelativeTime } from "@/utils/dateUtils";
import { cn } from "@/utils/cn";

function getCategoryMeta(category, type) {
  const key = (category || type || "").toLowerCase();

  if (key.includes("security") || key.includes("auth") || key.includes("session")) {
    return {
      icon: ShieldAlert,
      badgeClass: "bg-amber-500/15 text-amber-500",
    };
  }
  if (key.includes("group")) {
    return {
      icon: Users,
      badgeClass: "bg-indigo-500/15 text-indigo-500",
    };
  }
  if (key.includes("message") || key.includes("chat") || key.includes("mention")) {
    return {
      icon: MessageSquare,
      badgeClass: "bg-[var(--brand-primary)]/15 text-[var(--brand-primary)]",
    };
  }
  return {
    icon: Bell,
    badgeClass: "bg-[var(--bg-subtle)] text-[var(--text-secondary)]",
  };
}

export function NotificationItem({
  notification,
  onSelect,
  onMarkRead,
  onDelete,
}) {
  if (!notification) return null;

  const id = notification.id || notification._id;
  const isUnread = !notification.isRead;
  const sender = notification.sender;
  const { icon: CategoryIcon, badgeClass } = getCategoryMeta(
    notification.category,
    notification.type
  );

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelect?.(notification)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect?.(notification);
        }
      }}
      className={cn(
        "group relative flex items-start gap-3 px-4 py-3 text-left transition-colors cursor-pointer",
        isUnread
          ? "bg-[var(--brand-primary)]/[0.06] hover:bg-[var(--brand-primary)]/[0.10]"
          : "hover:bg-[var(--bg-subtle)]/60"
      )}
    >
      {/* Left Avatar or Category Icon */}
      <div className="relative shrink-0 mt-0.5">
        {sender?.name || sender?.avatar ? (
          <Avatar size="sm" src={sender.avatar} name={sender.name} />
        ) : (
          <div
            className={cn(
              "w-8 h-8 rounded-full flex items-center justify-center",
              badgeClass
            )}
          >
            <CategoryIcon className="w-4 h-4" />
          </div>
        )}

        {isUnread && (
          <span
            aria-hidden="true"
            className="absolute -top-0.5 -left-0.5 w-2.5 h-2.5 rounded-full bg-[var(--brand-primary)] ring-2 ring-[var(--bg-surface)]"
          />
        )}
      </div>

      {/* Content */}
      <div className="min-w-0 flex-1 space-y-0.5">
        <p
          className={cn(
            "text-xs leading-snug line-clamp-1",
            isUnread
              ? "font-bold text-[var(--text-primary)]"
              : "font-medium text-[var(--text-primary)]"
          )}
        >
          {notification.title || "Notification"}
        </p>

        {notification.body && (
          <p className="text-[11px] text-[var(--text-secondary)] line-clamp-2 leading-relaxed">
            {notification.body}
          </p>
        )}

        <p className="text-[10px] text-[var(--text-muted)] pt-0.5">
          {notification.createdAt
            ? formatRelativeTime(notification.createdAt)
            : "just now"}
        </p>
      </div>

      {/* Quick Row Actions */}
      <div
        className="flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        {isUnread && (
          <button
            type="button"
            onClick={() => onMarkRead?.(id)}
            title="Mark as read"
            aria-label="Mark as read"
            className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--brand-primary)] hover:bg-[var(--bg-surface)] transition-colors"
          >
            <Check className="w-3.5 h-3.5" />
          </button>
        )}

        <button
          type="button"
          onClick={() => onDelete?.(id)}
          title="Delete notification"
          aria-label="Delete notification"
          className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-rose-500 hover:bg-[var(--bg-surface)] transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

export default NotificationItem;