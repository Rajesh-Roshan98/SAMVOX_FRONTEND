/**
 * Reverse-Scrolling Conversation Timeline
 * Renders date dividers, clustered MessageBubbles, upward infinite pagination,
 * live TypingIndicator, floating jump-to-bottom button, and read receipt dispatch.
 */

import { useMemo, useEffect, useRef } from "react";
import { ArrowDown, MessageSquareText } from "lucide-react";
import { MessageBubble } from "./MessageBubble";
import { MessageSkeleton } from "./MessageSkeleton";
import { TypingIndicator } from "./TypingIndicator";
import { InfiniteScrollLoader } from "@/components/common/InfiniteScrollLoader";
import { EmptyState } from "@/components/common/EmptyState";
import { useInfiniteMessages } from "../hooks/useInfiniteMessages";
import { messageApi } from "../api/messageApi";
import {
  groupMessagesWithMetadata,
  getMessageId,
  isOwnMessage,
} from "../utils/messageHelpers";
import { authStore } from "@/features/auth/store/authStore";
import { useSocket } from "@/hooks/useSocket";
import { SOCKET_EVENTS } from "@/constants/socketEvents";
import { useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/constants/queryKeys";

export function MessageList({
  targetId,
  isGroupChat = false,
  onReply,
  onEdit,
  onRetry,
  onOpenMedia,
}) {
  const currentUserId = authStore((state) => state.user?.id || state.user?._id);
  const { emit, isConnected } = useSocket();
  const queryClient = useQueryClient();
  const acknowledgedIdsRef = useRef(new Set());

  const {
    messages,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    scrollContainerRef,
    showScrollButton,
    loadOlderMessages,
    handleScroll,
    jumpToBottom,
    deleteMessage,
    toggleReaction,
    togglePin,
    toggleStar,
  } = useInfiniteMessages(targetId);

  const enrichedMessages = useMemo(
    () => groupMessagesWithMetadata(messages, currentUserId),
    [messages, currentUserId]
  );

  // Dispatch seen/read receipts for incoming unread messages when conversation is open
  useEffect(() => {
    if (!targetId || !currentUserId || !isConnected || messages.length === 0) return;

    const unreadIncoming = messages.filter((msg) => {
      const id = getMessageId(msg);
      if (!id || id.startsWith("temp-") || acknowledgedIdsRef.current.has(id)) {
        return false;
      }
      if (isOwnMessage(msg, currentUserId)) return false;

      const alreadySeen =
        msg.status?.seen ||
        (Array.isArray(msg.seenBy) &&
          msg.seenBy.some((u) => (u.id || u._id || u).toString() === currentUserId.toString()));

      return !alreadySeen;
    });

    if (unreadIncoming.length === 0) return;

    const unreadIds = unreadIncoming.map((m) => getMessageId(m));
    const didEmit = emit(SOCKET_EVENTS.MESSAGE_SEEN, { targetId });
    if (!didEmit) return;

    unreadIds.forEach((id) => acknowledgedIdsRef.current.add(id));

    // Mark latest message seen via REST
    const latestId = unreadIds[unreadIds.length - 1];
    messageApi.markMessageSeen(latestId).catch(() => {});

    // Zero out unread badge in sidebar cache
    queryClient.setQueryData(queryKeys.chats.list(), (oldChats) => {
      if (!Array.isArray(oldChats)) return oldChats;
      return oldChats.map((chat) =>
        (chat.id || chat._id) === targetId ? { ...chat, unreadCount: 0 } : chat
      );
    });
  }, [messages, targetId, currentUserId, isConnected, emit, queryClient]);

  if (isLoading) {
    return (
      <div className="flex-1 overflow-y-auto">
        <MessageSkeleton />
      </div>
    );
  }

  return (
    <div className="relative flex-1 min-h-0 flex flex-col">
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto py-4 space-y-1 scroll-smooth samvox-chat-wallpaper"
      >
        {/* Top Upward Pagination Sentinel */}
        {hasNextPage && (
          <InfiniteScrollLoader
            onLoadMore={loadOlderMessages}
            isLoading={isFetchingNextPage}
            hasMore={hasNextPage}
          />
        )}

        {enrichedMessages.length === 0 ? (
          <div className="h-full flex items-center justify-center p-6">
            <EmptyState
              icon={<MessageSquareText className="w-6 h-6" />}
              title="No messages yet"
              description="Send the first message below to start the conversation."
            />
          </div>
        ) : (
          enrichedMessages.map((msg) => {
            const id = getMessageId(msg);
            const { showDateDivider, dateLabel } = msg._meta || {};

            return (
              <div key={id}>
                {showDateDivider && dateLabel && (
                  <div className="flex justify-center my-4">
                    <span className="px-3 py-1 rounded-full text-[11px] font-medium bg-[var(--bg-surface)] text-[var(--text-muted)] border border-[var(--border-default)] shadow-2xs">
                      {dateLabel}
                    </span>
                  </div>
                )}

                <MessageBubble
                  message={msg}
                  allMessages={messages}
                  currentUserId={currentUserId}
                  isGroupChat={isGroupChat}
                  onReply={onReply}
                  onEdit={onEdit}
                  onDelete={deleteMessage}
                  onReact={toggleReaction}
                  onPin={togglePin}
                  onStar={toggleStar}
                  onRetry={onRetry}
                  onOpenMedia={onOpenMedia}
                />
              </div>
            );
          })
        )}

        {/* Live Peer Typing Indicator */}
        <TypingIndicator targetId={targetId} isGroupChat={isGroupChat} />
      </div>

      {/* Floating Scroll-to-Bottom Button */}
      {showScrollButton && (
        <button
          type="button"
          onClick={jumpToBottom}
          aria-label="Scroll to latest messages"
          className="absolute bottom-4 right-4 z-20 p-2.5 rounded-full bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-default)] shadow-lg hover:bg-[var(--bg-subtle)] transition-all"
        >
          <ArrowDown className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}

export default MessageList;