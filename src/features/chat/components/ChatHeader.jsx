/**
 * Active Conversation Header Bar
 * Displays mobile back navigation, avatar, title, real-time presence or typing subtitle,
 * and profile/group info drawer triggers.
 */

import { useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { useSocket } from "@/hooks/useSocket";
import connectingBridgeSvg from "@/assets/animations/connecting-bridge.svg";
import { ArrowLeft, Info, Users, ShieldBan } from "lucide-react";
import { Avatar } from "@/components/common/Avatar";
import { OnlineStatus } from "@/components/common/OnlineStatus";
import { chatStore } from "../store/chatStore";
import { getChatId } from "../hooks/useChats";
import { queryKeys } from "@/constants/queryKeys";
import { formatRelativeTime } from "@/utils/dateUtils";

export function ChatHeader({ chat, onBack, onOpenInfo }) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { isConnected } = useSocket();
  const chatId = getChatId(chat);
  const typingUsers = chatStore((state) => state.typingByChat[chatId]);

  if (!chat) return null;

  const isGroup = Boolean(chat.isGroupChat);
  const cachedPresence =
    !isGroup && chat.participantId
      ? queryClient.getQueryData(queryKeys.users.presence([chat.participantId]))
      : null;

  const isOnline = cachedPresence?.isOnline ?? chat.isOnline ?? false;
  const lastSeen = cachedPresence?.lastSeen ?? chat.lastSeen ?? null;
  const isTyping = Array.isArray(typingUsers) && typingUsers.length > 0;

  let subtitle;
  if (isTyping) {
    subtitle = t("chat.window.typing", { name: typingUsers[0]?.name || t("common.unknown") });
  } else if (isGroup) {
    const count = chat.participants?.length;
    subtitle = count ? t("chat.header.membersCount", { count }) : t("chat.header.groupInfo");
  } else if (chat.isBlocked) {
    subtitle = t("users.blocked.blockedLabel");
  } else if (isOnline) {
    subtitle = t("chat.header.online");
  } else if (lastSeen) {
    subtitle = t("chat.header.lastSeen", { time: formatRelativeTime(lastSeen) });
  } else {
    subtitle = t("chat.header.offline");
  }

  return (
    <header className="flex items-center justify-between gap-3 px-3 sm:px-4 py-2.5 bg-[var(--bg-surface)] border-b border-[var(--border-default)] shrink-0">
      <div className="flex items-center gap-2.5 min-w-0">
        {/* Mobile Back Button */}
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to conversations"
            className="md:hidden p-1.5 -ml-1 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        )}

        {/* Clickable Identity Trigger */}
        <button
          type="button"
          onClick={onOpenInfo}
          className="flex items-center gap-3 min-w-0 text-left hover:opacity-90 transition-opacity"
        >
          <div className="relative shrink-0">
            <Avatar
              size="md"
              src={chat.avatar}
              name={chat.name || "Chat"}
            />
            {!isGroup && isOnline && (
              <span className="absolute -bottom-0.5 -right-0.5 ring-2 ring-[var(--bg-surface)] rounded-full">
                <OnlineStatus status="online" size="sm" />
              </span>
            )}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h3 className="text-sm font-bold text-[var(--text-primary)] truncate">
                {chat.name || "Conversation"}
              </h3>
              {chat.isBlocked && (
                <ShieldBan className="w-3.5 h-3.5 text-rose-500 shrink-0" />
              )}
            </div>
            <p
              className={`text-[11px] truncate flex items-center gap-1.5 ${
                !isConnected
                  ? "text-amber-600 dark:text-amber-400 font-medium"
                  : isTyping || isOnline
                  ? "text-[var(--brand-primary)] font-medium"
                  : "text-[var(--text-muted)]"
              }`}
            >
              {!isConnected ? (
                <>
                  <img
                    src={connectingBridgeSvg}
                    alt=""
                    aria-hidden="true"
                    className="h-3.5 w-5 shrink-0"
                  />
                  <span>Reconnecting...</span>
                </>
              ) : (
                subtitle
              )}
            </p>
          </div>
        </button>
      </div>

      {/* Right Action Buttons */}
      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={onOpenInfo}
          title={isGroup ? "Group Info" : "Contact Info"}
          aria-label={isGroup ? "Group Info" : "Contact Info"}
          className="p-2 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors"
        >
          {isGroup ? <Users className="w-4 h-4" /> : <Info className="w-4 h-4" />}
        </button>
      </div>
    </header>
  );
}

export default ChatHeader;