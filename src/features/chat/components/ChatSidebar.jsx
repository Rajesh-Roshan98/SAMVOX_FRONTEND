/**
 * Complete Left-Hand Conversation & Discovery Sidebar
 * Assembles sidebar header, quick actions (New Chat, Blocked Contacts),
 * ChatSearch filter bar, and ChatList feed.
 */

import { useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import {
  MessageSquarePlus,
  Users,
  MoreVertical,
  ShieldOff,
  Archive,
  Link2,
} from "lucide-react";
import { ChatSearch } from "./ChatSearch";
import { ChatList } from "./ChatList";
import { UserSearchModal } from "@/features/user/components/UserSearchModal";
import { BlockedUsersModal } from "@/features/user/components/BlockedUsersModal";
import { CreateGroupModal } from "@/features/group/components/CreateGroupModal";
import { JoinGroupModal } from "@/features/group/components/JoinGroupModal";
import { Dropdown } from "@/components/common/Dropdown";
import { useChats } from "../hooks/useChats";
import { chatStore } from "../store/chatStore";

export function ChatSidebar({ onOpenCreateGroup }) {
  const { t } = useTranslation();
  const [isNewChatOpen, setIsNewChatOpen] = useState(false);
  const [isBlockedModalOpen, setIsBlockedModalOpen] = useState(false);
  const [isCreateGroupOpen, setIsCreateGroupOpen] = useState(false);
  const [isJoinGroupOpen, setIsJoinGroupOpen] = useState(false);

  const { chats } = useChats();
  const setActiveFilter = chatStore((state) => state.setActiveFilter);

  const { unreadTotal, archivedCount } = useMemo(() => {
    let unread = 0;
    let archived = 0;

    chats.forEach((chat) => {
      if (chat.isArchived) {
        archived += 1;
      } else if (chat.unreadCount > 0 && !chat.isMuted) {
        unread += chat.unreadCount;
      }
    });

    return { unreadTotal: unread, archivedCount: archived };
  }, [chats]);

  const sidebarMenuItems = [
    {
      label: t("groups.join.menuAction", "Join Group via Invite"),
      icon: <Link2 className="w-4 h-4" />,
      onClick: () => setIsJoinGroupOpen(true),
    },
    {
      label: t("chat.sidebar.filters.archived"),
      icon: <Archive className="w-4 h-4" />,
      onClick: () => setActiveFilter("archived"),
    },
    {
      label: t("users.blocked.title"),
      icon: <ShieldOff className="w-4 h-4" />,
      onClick: () => setIsBlockedModalOpen(true),
    },
  ];

  return (
    <>
      <aside
        aria-label={t("chat.sidebar.title")}
        className="h-full w-full flex flex-col bg-[var(--bg-surface)] border-r border-[var(--border-default)]"
      >
        {/* Top Sidebar Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border-subtle)] shrink-0">
          <h2 className="text-base font-bold tracking-tight text-[var(--text-primary)]">
            {t("chat.sidebar.title")}
          </h2>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setIsNewChatOpen(true)}
              title={t("chat.sidebar.newChat")}
              aria-label={t("chat.sidebar.newChat")}
              className="p-2 rounded-xl text-[var(--text-secondary)] hover:text-[var(--brand-primary)] hover:bg-[var(--bg-subtle)] transition-colors"
            >
              <MessageSquarePlus className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                setIsCreateGroupOpen(true);
                onOpenCreateGroup?.();
              }}
              title={t("chat.sidebar.newGroup")}
              aria-label={t("chat.sidebar.newGroup")}
              className="p-2 rounded-xl text-[var(--text-secondary)] hover:text-[var(--brand-primary)] hover:bg-[var(--bg-subtle)] transition-colors"
            >
              <Users className="w-4 h-4" />
            </button>

            <Dropdown
              align="right"
              trigger={
                <button
                  type="button"
                  aria-label={t("chat.sidebar.inboxOptions")}
                  className="p-2 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors"
                >
                  <MoreVertical className="w-4 h-4" />
                </button>
              }
              items={sidebarMenuItems}
            />
          </div>
        </div>

        {/* Search & Filter Tabs */}
        <ChatSearch
          unreadTotal={unreadTotal}
          archivedCount={archivedCount}
        />

        {/* Scrollable Conversation List */}
        <ChatList onOpenNewChat={() => setIsNewChatOpen(true)} />
      </aside>

      {/* Modals */}
      <UserSearchModal
        isOpen={isNewChatOpen}
        onClose={() => setIsNewChatOpen(false)}
      />

      <BlockedUsersModal
        isOpen={isBlockedModalOpen}
        onClose={() => setIsBlockedModalOpen(false)}
      />

      <CreateGroupModal
        isOpen={isCreateGroupOpen}
        onClose={() => setIsCreateGroupOpen(false)}
      />

      <JoinGroupModal
        isOpen={isJoinGroupOpen}
        onClose={() => setIsJoinGroupOpen(false)}
      />
    </>
  );
}

export default ChatSidebar;