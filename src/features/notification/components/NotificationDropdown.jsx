/**
 * Popover Real-Time Notification Inbox Tray
 * Anchored to Navbar bell button with All / Unread filter tabs,
 * Mark All Read, Clear All, deep-link routing, and EmptyState.
 */

import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Bell, CheckCheck, Trash2 } from "lucide-react";
import { NotificationBadge } from "./NotificationBadge";
import { NotificationItem } from "./NotificationItem";
import { Spinner } from "@/components/common/Spinner";
import { EmptyState } from "@/components/common/EmptyState";
import { useNotifications } from "../hooks/useNotifications";
import { useClickOutside } from "@/hooks/useClickOutside";
import { ROUTES, ROUTE_BUILDERS } from "@/constants/routes";
import { cn } from "@/utils/cn";

export function NotificationDropdown() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const containerRef = useRef(null);

  const [isOpen, setIsOpen] = useState(false);
  const [filterTab, setFilterTab] = useState("all"); // "all" | "unread"

  useClickOutside(containerRef, () => setIsOpen(false));

  const {
    notifications,
    unreadCount,
    isLoading,
    error,
    refetch,
    markAsRead,
    markAllAsRead,
    isMarkingAllRead,
    deleteNotification,
    clearAllNotifications,
    isClearingAll,
  } = useNotifications({
    isReadFilter: filterTab === "unread" ? false : undefined,
  });

  const handleNotificationClick = async (notification) => {
    const id = notification.id || notification._id;
    if (id && !notification.isRead) {
      await markAsRead(id);
    }

    setIsOpen(false);

    if (notification.actionUrl) {
      navigate(notification.actionUrl);
      return;
    }

    const targetModel = (notification.targetModel || "").toLowerCase();
    if (
      notification.targetId &&
      (targetModel === "chat" || targetModel === "group" || targetModel === "message")
    ) {
      navigate(ROUTE_BUILDERS.chatRoom(notification.targetId));
    } else if (notification.category === "security") {
      navigate(ROUTES.SETTINGS.BASE);
    }
  };

  return (
    <div ref={containerRef} className="relative inline-flex items-center">
      {/* Bell Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={t("notifications.title")}
        aria-expanded={isOpen}
        className={cn(
          "relative p-2 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors",
          isOpen && "bg-[var(--bg-subtle)] text-[var(--text-primary)]"
        )}
      >
        <Bell className="w-5 h-5" />
        <NotificationBadge
          count={unreadCount}
          className="absolute -top-0.5 -right-0.5"
        />
      </button>

      {/* Dropdown Popover Tray */}
      {isOpen && (
        <div
          role="dialog"
          aria-label={t("notifications.title")}
          className="fixed inset-x-3 top-[72px] sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 w-auto sm:w-96 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-xl z-50 overflow-hidden"
        >
          {/* Header */}
          <div className="px-4 py-3 border-b border-[var(--border-subtle)] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <h3 className="text-xs font-bold text-[var(--text-primary)]">
                {t("notifications.title")}
              </h3>
              {unreadCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-[var(--brand-primary)]/15 text-[var(--brand-primary)]">
                  {t("notifications.unreadCount", { count: unreadCount })}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1">
              {unreadCount > 0 && (
                <button
                  type="button"
                  disabled={isMarkingAllRead}
                  onClick={() => markAllAsRead()}
                  title={t("notifications.markAllRead")}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium text-[var(--brand-primary)] hover:bg-[var(--brand-primary)]/10 transition-colors"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  <span>{t("notifications.markAllRead")}</span>
                </button>
              )}

              {notifications.length > 0 && (
                <button
                  type="button"
                  disabled={isClearingAll}
                  onClick={() => clearAllNotifications()}
                  title={t("notifications.clearAll")}
                  className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center gap-1 px-3 py-2 border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)]/40">
            <button
              type="button"
              onClick={() => setFilterTab("all")}
              className={cn(
                "px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors",
                filterTab === "all"
                  ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-2xs"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              )}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => setFilterTab("unread")}
              className={cn(
                "px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors",
                filterTab === "unread"
                  ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-2xs"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              )}
            >
              Unread
            </button>
          </div>

          {/* Notification List */}
          <div className="max-h-96 overflow-y-auto divide-y divide-[var(--border-subtle)]">
            {isLoading ? (
              <div className="flex justify-center py-10">
                <Spinner size="md" />
              </div>
            ) : error ? (
              <div className="py-8 px-4 text-center space-y-2">
                <p className="text-xs text-rose-500 font-medium">
                  {error.message || "Failed to load notifications."}
                </p>
                <button
                  type="button"
                  onClick={() => refetch()}
                  className="text-xs font-semibold text-[var(--brand-primary)] hover:underline"
                >
                  {t("common.retry")}
                </button>
              </div>
            ) : notifications.length === 0 ? (
              <div className="py-8 px-4">
                <EmptyState
                  title={
                    filterTab === "unread"
                      ? "All caught up!"
                      : "No notifications yet"
                  }
                  description={
                    filterTab === "unread"
                      ? "You have no unread alerts."
                      : "Mentions, group invites, and security alerts will appear here."
                  }
                />
              </div>
            ) : (
              notifications.map((item) => (
                <NotificationItem
                  key={item.id || item._id}
                  notification={item}
                  onSelect={handleNotificationClick}
                  onMarkRead={markAsRead}
                  onDelete={deleteNotification}
                />
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default NotificationDropdown;