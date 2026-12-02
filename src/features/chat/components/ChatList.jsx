/**
 * Filtered Conversation Feed
 * Renders sorted, filtered ChatItem rows, loading skeletons, or contextual empty states.
 */

import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { MessageSquare, Archive, Search } from "lucide-react";
import { ChatItem } from "./ChatItem";
import { ChatSkeleton } from "./ChatSkeleton";
import { EmptyState } from "@/components/common/EmptyState";
import { Button } from "@/components/common/Button";
import { chatStore } from "../store/chatStore";
import { useChats, getChatId } from "../hooks/useChats";
import { ROUTES } from "@/constants/routes";

export function ChatList({ onOpenNewChat }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const activeChatId = chatStore((state) => state.activeChatId);
  const setActiveChatId = chatStore((state) => state.setActiveChatId);
  const activeFilter = chatStore((state) => state.activeFilter);
  const searchQuery = chatStore((state) => state.searchQuery);

  const {
    chats,
    isLoading,
    togglePin,
    toggleMute,
    toggleArchive,
    deleteChat,
  } = useChats();

  const filteredChats = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return chats.filter((chat) => {
      // 1. Tab filter rules
      if (activeFilter === "archived") {
        if (!chat.isArchived) return false;
      } else {
        // Hide archived chats from All / Unread / Groups views
        if (chat.isArchived) return false;
        if (activeFilter === "unread" && (!chat.unreadCount || chat.unreadCount <= 0)) {
          return false;
        }
        if (activeFilter === "groups" && !chat.isGroupChat) {
          return false;
        }
      }

      // 2. Search filter rule
      if (normalizedQuery) {
        const nameMatch = (chat.name || "").toLowerCase().includes(normalizedQuery);
        const snippetMatch = (chat.lastMessage?.content || "")
          .toLowerCase()
          .includes(normalizedQuery);
        return nameMatch || snippetMatch;
      }

      return true;
    });
  }, [chats, activeFilter, searchQuery]);

  const handleSelectChat = (chat) => {
    const id = getChatId(chat);
    if (!id) return;
    setActiveChatId(id);
    navigate(ROUTES.CHAT.ROOM.replace(":chatId", id));
  };

  if (isLoading) {
    return <ChatSkeleton count={7} />;
  }

  if (filteredChats.length === 0) {
    if (searchQuery.trim()) {
      return (
        <div className="p-6">
          <EmptyState
            icon={<Search className="w-6 h-6" />}
            title={t("chat.sidebar.noSearchResults")}
            description={t("chat.sidebar.noChatsDesc")}
          />
        </div>
      );
    }

    if (activeFilter === "archived") {
      return (
        <div className="p-6">
          <EmptyState
            icon={<Archive className="w-6 h-6" />}
            title="No archived chats"
            description="Conversations you archive will stay tucked away here."
          />
        </div>
      );
    }

    return (
      <div className="p-6">
        <EmptyState
          icon={<MessageSquare className="w-6 h-6" />}
          title="No conversations yet"
          description="Start a direct conversation with someone on SAMVOX."
          action={
            onOpenNewChat && (
              <Button size="sm" onClick={onOpenNewChat}>
                Start New Chat
              </Button>
            )
          }
        />
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto py-1.5 space-y-0.5">
      {filteredChats.map((chat) => {
        const id = getChatId(chat);
        return (
          <ChatItem
            key={id}
            chat={chat}
            isActive={activeChatId === id}
            onSelect={handleSelectChat}
            onTogglePin={togglePin}
            onToggleMute={toggleMute}
            onToggleArchive={toggleArchive}
            onDelete={deleteChat}
          />
        );
      })}
    </div>
  );
}

export default ChatList;