/**
 * Active Conversation Viewport
 * Joins the socket room for chatId, resolves active chat metadata, and coordinates
 * ChatHeader, MessageList, MessageInput, MediaViewer lightbox, and UserProfileDrawer.
 */

import { useState, useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { Lock } from "lucide-react";
import emptyChatAnim from "@/assets/animations/empty-chat.svg";
import { ChatHeader } from "./ChatHeader";
import { MessageList } from "./MessageList";
import { MessageInput } from "./MessageInput";
import { MediaViewer } from "@/components/common/MediaViewer";
import { UserProfileDrawer } from "@/features/user/components/UserProfileDrawer";
import { GroupInfoModal } from "@/features/group/components/GroupInfoModal";
import { useGroup } from "@/features/group/hooks/useGroup";
import { useChats, getChatId } from "../hooks/useChats";
import { useMessages } from "../hooks/useMessages";
import { useSendMessage } from "../hooks/useSendMessage";
import { chatApi } from "../api/chatApi";
import { useSocket } from "@/hooks/useSocket";
import { queryKeys } from "@/constants/queryKeys";
import { APP_CONSTANTS } from "@/constants/appConstants";

export function ChatWindow({ chatId, onBack, onOpenGroupInfo }) {
  const { t } = useTranslation();
  const [prevChatId, setPrevChatId] = useState(chatId);
  const [replyingTo, setReplyingTo] = useState(null);
  const [editingMessage, setEditingMessage] = useState(null);
  const [lightboxMedia, setLightboxMedia] = useState(null); // { url, type }
  const [isProfileDrawerOpen, setIsProfileDrawerOpen] = useState(false);
  const [isGroupInfoOpen, setIsGroupInfoOpen] = useState(false);

  // Reset reply/edit/drawer state synchronously when switching conversations
  if (prevChatId !== chatId) {
    setPrevChatId(chatId);
    setReplyingTo(null);
    setEditingMessage(null);
    setIsProfileDrawerOpen(false);
    setIsGroupInfoOpen(false);
  }

  const { joinChatRoom, leaveChatRoom } = useSocket();
  const { chats } = useChats();

  // Resolve chat from cached inbox list or fetch directly on deep-link reload
  const cachedChat = useMemo(
    () => chats.find((c) => getChatId(c) === chatId) || null,
    [chats, chatId]
  );

  const { data: fetchedChat } = useQuery({
    queryKey: queryKeys.chats.detail(chatId),
    queryFn: () => chatApi.getChatById(chatId),
    enabled: Boolean(chatId) && !cachedChat,
    staleTime: 1000 * 60,
  });

  const activeChat = cachedChat || fetchedChat?.chat || fetchedChat || null;
  const isGroupChat = Boolean(activeChat?.isGroupChat);
  const resolvedGroupId = isGroupChat
    ? activeChat?.groupId || activeChat?.group?.id || activeChat?.group?._id || chatId || null
    : null;
  const targetModel = isGroupChat
    ? APP_CONSTANTS?.TARGET_MODELS?.GROUP || "Group"
    : APP_CONSTANTS?.TARGET_MODELS?.CHAT || "Chat";

  const { canSendMessages } = useGroup(resolvedGroupId);
  const { editMessage } = useMessages(chatId);
  const peerUserId = !isGroupChat ? activeChat?.participantId || null : null;
  const groupEncryption = isGroupChat
    ? {
        isEncrypted: Boolean(activeChat?.isEncrypted),
        currentKeyVersion: activeChat?.currentKeyVersion || 1,
      }
    : null;
  const { sendMessage, isSending, retrySendMessage } = useSendMessage(
    chatId,
    targetModel,
    peerUserId,
    groupEncryption
  );

  // Join and leave the Socket.IO conversation room
  useEffect(() => {
    if (!chatId) return;
    joinChatRoom(chatId);
    return () => {
      leaveChatRoom(chatId);
    };
  }, [chatId, joinChatRoom, leaveChatRoom]);

  if (!chatId) {
    return (
      <div className="h-full w-full flex flex-col items-center justify-center p-8 text-center samvox-chat-wallpaper">
        <div className="w-24 h-24 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] flex items-center justify-center mb-4 shadow-sm p-3">
          <img src={emptyChatAnim} alt="" aria-hidden="true" className="w-full h-full object-contain" />
        </div>
        <h3 className="text-base font-bold text-[var(--text-primary)]">
          {t("chat.window.selectChat")}
        </h3>
        <p className="text-xs text-[var(--text-muted)] max-w-xs mt-1.5 leading-relaxed">
          {t("chat.window.selectChatDesc")}
        </p>
        <div className="mt-6 inline-flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
          <Lock className="w-3 h-3" aria-hidden="true" />
          <span>{t("chat.window.secureConnection")}</span>
        </div>
      </div>
    );
  }

  const handleOpenInfo = () => {
    if (isGroupChat) {
      setIsGroupInfoOpen(true);
      onOpenGroupInfo?.(activeChat);
    } else if (activeChat?.participantId) {
      setIsProfileDrawerOpen(true);
    }
  };

  const handleSaveEdit = async (msg, updatedContent) => {
    const msgId = msg.id || msg._id;
    if (!msgId) return;
    await editMessage({ messageId: msgId, content: updatedContent });
  };

  const isInputDisabled = Boolean(
    activeChat?.isBlocked ||
      activeChat?.isLocked ||
      (isGroupChat && canSendMessages === false)
  );

  return (
    <div className="h-full w-full flex flex-col bg-[var(--bg-app)] overflow-hidden">
      <ChatHeader
        chat={activeChat || { id: chatId, name: t("common.loading") }}
        onBack={onBack}
        onOpenInfo={handleOpenInfo}
      />

      <div className="flex-1 min-h-0 w-full flex flex-col overflow-hidden">
        <div className="flex-1 min-h-0 w-full max-w-5xl mx-auto flex flex-col">
          <MessageList
            targetId={chatId}
            isGroupChat={isGroupChat}
            onReply={(msg) => {
              setEditingMessage(null);
              setReplyingTo(msg);
            }}
            onEdit={(msg) => {
              setReplyingTo(null);
              setEditingMessage(msg);
            }}
            onRetry={retrySendMessage}
            onOpenMedia={(url, type) => setLightboxMedia({ url, type })}
          />
        </div>
      </div>

      <MessageInput
        targetId={chatId}
        disabled={isInputDisabled}
        replyingTo={replyingTo}
        onCancelReply={() => setReplyingTo(null)}
        editingMessage={editingMessage}
        onCancelEdit={() => setEditingMessage(null)}
        onSaveEdit={handleSaveEdit}
        onSendMessage={sendMessage}
        isSending={isSending}
      />

      {/* Fullscreen Media Lightbox */}
      {lightboxMedia && (
        <MediaViewer
          isOpen={Boolean(lightboxMedia)}
          src={lightboxMedia.url}
          type={lightboxMedia.type}
          onClose={() => setLightboxMedia(null)}
        />
      )}

      {/* 1-on-1 Contact Profile Drawer */}
      {!isGroupChat && activeChat?.participantId && (
        <UserProfileDrawer
          userId={activeChat.participantId}
          isOpen={isProfileDrawerOpen}
          onClose={() => setIsProfileDrawerOpen(false)}
          isBlocked={Boolean(activeChat.isBlocked)}
          isMuted={Boolean(activeChat.isMuted)}
        />
      )}

      {/* Group Community Info & Role Management Modal */}
      {isGroupChat && resolvedGroupId && (
        <GroupInfoModal
          isOpen={isGroupInfoOpen}
          onClose={() => setIsGroupInfoOpen(false)}
          groupId={resolvedGroupId}
        />
      )}
    </div>
  );
}

export default ChatWindow;