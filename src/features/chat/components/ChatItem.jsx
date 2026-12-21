/**
 * Sidebar Conversation Row Item
 * Displays avatar, live presence dot, last message snippet or draft,
 * unread badge, pin/mute indicators, and contextual action dropdown.
 */

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  Pin,
  VolumeX,
  Archive,
  ArchiveRestore,
  Trash2,
  MoreVertical,
  Image as ImageIcon,
  Mic,
  FileText,
} from "lucide-react";
import { Avatar } from "@/components/common/Avatar";
import { OnlineStatus } from "@/components/common/OnlineStatus";
import { UnreadBadge } from "@/components/common/UnreadBadge";
import { Dropdown } from "@/components/common/Dropdown";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { SeenStatus } from "./SeenStatus";
import { useDecryptedText } from "../hooks/useDecryptedText";
import { authStore } from "@/features/auth/store/authStore";
import { isOwnMessage, resolveMessageDeliveryState } from "../utils/messageHelpers";
import { chatStore } from "../store/chatStore";
import { getChatId } from "../hooks/useChats";
import { queryKeys } from "@/constants/queryKeys";
import { formatChatTimestamp } from "@/utils/dateUtils";
import { cn } from "@/utils/cn";

/**
 * Formats lastMessage object or string into a readable inbox snippet.
 */
function formatLastMessageSnippet(lastMessage) {
  if (!lastMessage) return "No messages yet";
  if (typeof lastMessage === "string") return lastMessage;

  if (lastMessage.isDeleted) return "This message was deleted";

  const type = (lastMessage.messageType || lastMessage.type || "text").toLowerCase();
  if (lastMessage.content?.trim()) {
    return lastMessage.content.trim();
  }

  switch (type) {
    case "image":
      return "Photo";
    case "video":
      return "Video";
    case "voice":
    case "audio":
      return "Voice message";
    case "document":
    case "file":
      return "Document";
    default:
      return "Attachment";
  }
}

export function ChatItem({
  chat,
  isActive = false,
  onSelect,
  onTogglePin,
  onToggleMute,
  onToggleArchive,
  onDelete,
}) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const queryClient = useQueryClient();

  const chatId = getChatId(chat);
  const currentUserId = authStore((state) => state.user?.id || state.user?._id);
  const draft = chatStore((state) => state.drafts[chatId]);
  const typingUsers = chatStore((state) => state.typingByChat[chatId]);

  // Read live presence from TanStack Query cache for 1-on-1 chats
  const cachedPresence =
    !chat.isGroupChat && chat.participantId
      ? queryClient.getQueryData(queryKeys.users.presence([chat.participantId]))
      : null;

  const isOnline = cachedPresence?.isOnline ?? chat.isOnline ?? false;
  const displayName = chat.name || "Unknown Conversation";
  const timestamp = chat.updatedAt
    ? formatChatTimestamp(chat.updatedAt)
    : chat.lastUpdatedTimeAgo || "";

  const isTyping = Array.isArray(typingUsers) && typingUsers.length > 0;
  const { text: decryptedLastMsg } = useDecryptedText(
    chat.lastMessage?.isEncrypted ? chat.lastMessage : null,
    currentUserId,
    !chat.isGroupChat ? chat.participantId : null,
    "🔒 Encrypted message",
    { isGroupChat: Boolean(chat.isGroupChat), groupId: chat.isGroupChat ? chat.groupId || chatId : null }
  );
  const resolvedLastMessage =
    chat.lastMessage?.isEncrypted && !chat.lastMessage?.deletedForEveryone
      ? { ...chat.lastMessage, content: decryptedLastMsg }
      : chat.lastMessage;
  const msgType = (chat.lastMessage?.messageType || chat.lastMessage?.type || "").toLowerCase();
  const showLastMessageTicks =
    Boolean(chat.lastMessage) &&
    typeof chat.lastMessage === "object" &&
    !chat.lastMessage.isDeleted &&
    isOwnMessage(chat.lastMessage, currentUserId);

  const menuItems = [
    {
      label: chat.isPinned ? "Unpin Chat" : "Pin Chat",
      icon: <Pin className="w-3.5 h-3.5" />,
      onClick: () => onTogglePin?.(chat),
    },
    {
      label: chat.isMuted ? "Unmute Notifications" : "Mute Notifications",
      icon: <VolumeX className="w-3.5 h-3.5" />,
      onClick: () => onToggleMute?.(chat),
    },
    {
      label: chat.isArchived ? "Unarchive Chat" : "Archive Chat",
      icon: chat.isArchived ? (
        <ArchiveRestore className="w-3.5 h-3.5" />
      ) : (
        <Archive className="w-3.5 h-3.5" />
      ),
      onClick: () => onToggleArchive?.(chat),
    },
    { divider: true },
    {
      label: "Delete Chat",
      icon: <Trash2 className="w-3.5 h-3.5" />,
      destructive: true,
      onClick: () => setShowDeleteConfirm(true),
    },
  ];

  return (
    <>
      <div
        role="button"
        tabIndex={0}
        onClick={() => onSelect?.(chat)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onSelect?.(chat);
          }
        }}
        className={cn(
          "group relative flex items-center gap-3 px-3 py-2.5 mx-2 rounded-xl cursor-pointer transition-all duration-150 select-none",
          isActive
            ? "bg-[var(--brand-primary)]/12 border border-[var(--brand-primary)]/25"
            : "hover:bg-[var(--bg-subtle)] border border-transparent"
        )}
      >
        {/* Avatar + Online Presence Dot */}
        <div className="relative shrink-0">
          <Avatar
            size="md"
            src={chat.avatar}
            name={displayName}
          />
          {!chat.isGroupChat && isOnline && (
            <span className="absolute -bottom-0.5 -right-0.5 ring-2 ring-[var(--bg-surface)] rounded-full">
              <OnlineStatus status="online" size="sm" />
            </span>
          )}
        </div>

        {/* Middle Content: Title & Snippet */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <h4
                className={cn(
                  "text-xs truncate",
                  chat.unreadCount > 0 || isActive
                    ? "font-bold text-[var(--text-primary)]"
                    : "font-semibold text-[var(--text-primary)]"
                )}
              >
                {displayName}
              </h4>
              {chat.isPinned && (
                <Pin className="w-3 h-3 text-[var(--brand-primary)] shrink-0 rotate-45" />
              )}
              {chat.isMuted && (
                <VolumeX className="w-3 h-3 text-[var(--text-muted)] shrink-0" />
              )}
            </div>

            <span
              className={cn(
                "text-[10px] shrink-0",
                chat.unreadCount > 0
                  ? "font-semibold text-[var(--brand-primary)]"
                  : "text-[var(--text-muted)]"
              )}
            >
              {timestamp}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 mt-1">
            <div className="flex items-center gap-1 min-w-0 flex-1 text-[11px]">
              {isTyping ? (
                <span className="text-[var(--brand-primary)] font-medium truncate">
                  typing...
                </span>
              ) : draft ? (
                <span className="truncate">
                  <span className="text-rose-500 font-medium">Draft: </span>
                  <span className="text-[var(--text-muted)]">{draft}</span>
                </span>
              ) : (
                <span
                  className={cn(
                    "flex items-center gap-1 truncate",
                    chat.unreadCount > 0
                      ? "font-medium text-[var(--text-primary)]"
                      : "text-[var(--text-muted)]"
                  )}
                >
                  {showLastMessageTicks && (
                    <SeenStatus
                      status={resolveMessageDeliveryState(chat.lastMessage)}
                      className="w-3 h-3"
                    />
                  )}
                  {msgType === "image" && <ImageIcon className="w-3 h-3 shrink-0" />}
                  {(msgType === "voice" || msgType === "audio") && (
                    <Mic className="w-3 h-3 shrink-0" />
                  )}
                  {(msgType === "document" || msgType === "file") && (
                    <FileText className="w-3 h-3 shrink-0" />
                  )}
                  <span className="truncate">
                    {formatLastMessageSnippet(resolvedLastMessage)}
                  </span>
                </span>
              )}
            </div>

            {/* Right Status: Unread Badge + Hover Menu */}
            <div className="flex items-center gap-1 shrink-0">
              {chat.unreadCount > 0 && !chat.isArchived && (
                <UnreadBadge count={chat.unreadCount} />
              )}

              <div
                onClick={(e) => e.stopPropagation()}
                className="opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity"
              >
                <Dropdown
                  align="right"
                  trigger={
                    <button
                      type="button"
                      aria-label="Conversation options"
                      className="p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)] transition-colors"
                    >
                      <MoreVertical className="w-3.5 h-3.5" />
                    </button>
                  }
                  items={menuItems}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={showDeleteConfirm}
        title="Delete Conversation?"
        message={`Delete your chat history with "${displayName}"? This removes the conversation from your inbox.`}
        confirmLabel="Delete"
        cancelLabel="Cancel"
        variant="danger"
        onConfirm={() => {
          setShowDeleteConfirm(false);
          onDelete?.(chatId);
        }}
        onClose={() => setShowDeleteConfirm(false)}
      />
    </>
  );
}

export default ChatItem;