/**
 * Master Conversation Inbox Facade Hook
 * Manages TanStack Query caching, pinned-first sorting, optimistic toggles,
 * and direct chat creation/navigation.
 */

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import i18n from "@/i18n";
import { chatApi } from "../api/chatApi";
import { chatStore } from "../store/chatStore";
import { queryKeys } from "@/constants/queryKeys";
import { ROUTES } from "@/constants/routes";

/**
 * Normalizes chat identifier whether backend DTO returned `id` or `_id`.
 */
export function getChatId(chat) {
  return chat?.id || chat?._id || null;
}

export function useChats() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const activeChatId = chatStore((state) => state.activeChatId);
  const setActiveChatId = chatStore((state) => state.setActiveChatId);

  // 1. INBOX QUERY (Sorted: Pinned first, then newest updatedAt)
  const {
    data: chats = [],
    isLoading,
    isRefetching,
    error,
    refetch,
  } = useQuery({
    queryKey: queryKeys.chats.list(),
    queryFn: () => chatApi.getUserChats(),
    staleTime: 1000 * 30,
    select: (rawList) => {
      const list = Array.isArray(rawList) ? rawList : [];
      return [...list].sort((a, b) => {
        if (Boolean(a.isPinned) !== Boolean(b.isPinned)) {
          return a.isPinned ? -1 : 1;
        }
        const timeA = new Date(a.updatedAt || a.lastMessageAt || 0).getTime();
        const timeB = new Date(b.updatedAt || b.lastMessageAt || 0).getTime();
        return timeB - timeA;
      });
    },
  });

  // Helper for optimistic boolean flag updates on the inbox list
  const applyOptimisticFlag = async (chatId, flagKey, nextValue) => {
    await queryClient.cancelQueries({ queryKey: queryKeys.chats.list() });
    const previousChats = queryClient.getQueryData(queryKeys.chats.list());

    queryClient.setQueryData(queryKeys.chats.list(), (old) => {
      if (!Array.isArray(old)) return old;
      return old.map((item) =>
        getChatId(item) === chatId ? { ...item, [flagKey]: nextValue } : item
      );
    });

    return { previousChats };
  };

  // 2. CREATE / OPEN DIRECT CHAT
  const createDirectChatMutation = useMutation({
    mutationFn: (targetUserId) => chatApi.createDirectChat(targetUserId),
    onSuccess: (createdChat) => {
      const chatObj = createdChat?.chat || createdChat;
      const newChatId = getChatId(chatObj);

      queryClient.invalidateQueries({ queryKey: queryKeys.chats.list() });

      if (newChatId) {
        setActiveChatId(newChatId);
        navigate(ROUTES.CHAT.ROOM.replace(":chatId", newChatId));
      }
    },
    onError: (err) => {
      toast.error(i18n.t("toast.titles.createChatFailed"), {
        description: err.message,
      });
    },
  });

  // 3. TOGGLE PIN
  const togglePinMutation = useMutation({
    mutationFn: ({ chatId, isPinned }) =>
      isPinned ? chatApi.unpinChat(chatId) : chatApi.pinChat(chatId),
    onMutate: ({ chatId, isPinned }) =>
      applyOptimisticFlag(chatId, "isPinned", !isPinned),
    onError: (err, _, context) => {
      if (context?.previousChats) {
        queryClient.setQueryData(queryKeys.chats.list(), context.previousChats);
      }
      toast.error(i18n.t("toast.titles.pinChatFailed"), { description: err.message });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.chats.list() });
    },
  });

  // 4. TOGGLE MUTE
  const toggleMuteMutation = useMutation({
    mutationFn: ({ chatId, isMuted }) =>
      isMuted ? chatApi.unmuteChat(chatId) : chatApi.muteChat(chatId),
    onMutate: ({ chatId, isMuted }) =>
      applyOptimisticFlag(chatId, "isMuted", !isMuted),
    onSuccess: (_, { isMuted }) => {
      toast.success(isMuted ? i18n.t("chat.toasts.unmuteSuccess") : i18n.t("chat.toasts.muteSuccess"));
    },
    onError: (err, _, context) => {
      if (context?.previousChats) {
        queryClient.setQueryData(queryKeys.chats.list(), context.previousChats);
      }
      toast.error(i18n.t("toast.titles.muteChatFailed"), { description: err.message });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.chats.list() });
    },
  });

  // 5. TOGGLE ARCHIVE
  const toggleArchiveMutation = useMutation({
    mutationFn: ({ chatId, isArchived }) =>
      isArchived ? chatApi.unarchiveChat(chatId) : chatApi.archiveChat(chatId),
    onMutate: ({ chatId, isArchived }) =>
      applyOptimisticFlag(chatId, "isArchived", !isArchived),
    onSuccess: (_, { chatId, isArchived }) => {
      if (!isArchived && activeChatId === chatId) {
        setActiveChatId(null);
        navigate(ROUTES.CHAT.BASE);
      }
      toast.success(isArchived ? i18n.t("chat.toasts.unarchiveSuccess") : i18n.t("chat.toasts.archiveSuccess"));
    },
    onError: (err, _, context) => {
      if (context?.previousChats) {
        queryClient.setQueryData(queryKeys.chats.list(), context.previousChats);
      }
      toast.error(i18n.t("toast.titles.archiveChatFailed"), { description: err.message });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.chats.list() });
    },
  });

  // 6. DELETE CHAT
  const deleteChatMutation = useMutation({
    mutationFn: (chatId) => chatApi.deleteChat(chatId),
    onMutate: async (chatId) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.chats.list() });
      const previousChats = queryClient.getQueryData(queryKeys.chats.list());

      queryClient.setQueryData(queryKeys.chats.list(), (old) => {
        if (!Array.isArray(old)) return old;
        return old.filter((item) => getChatId(item) !== chatId);
      });

      return { previousChats };
    },
    onSuccess: (_, chatId) => {
      if (activeChatId === chatId) {
        setActiveChatId(null);
        navigate(ROUTES.CHAT.BASE);
      }
      toast.success(i18n.t("chat.toasts.chatDeleteSuccess"));
    },
    onError: (err, _, context) => {
      if (context?.previousChats) {
        queryClient.setQueryData(queryKeys.chats.list(), context.previousChats);
      }
      toast.error(i18n.t("toast.titles.deleteChatFailed"), { description: err.message });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.chats.list() });
    },
  });

  return {
    chats,
    rawChats: chats,
    isLoading,
    isRefetching,
    error,
    refetch,
    // Actions
    createDirectChat: createDirectChatMutation.mutateAsync,
    isCreatingDirectChat: createDirectChatMutation.isPending,
    togglePin: (chat) =>
      togglePinMutation.mutateAsync({
        chatId: getChatId(chat),
        isPinned: Boolean(chat.isPinned),
      }),
    toggleMute: (chat) =>
      toggleMuteMutation.mutateAsync({
        chatId: getChatId(chat),
        isMuted: Boolean(chat.isMuted),
      }),
    toggleArchive: (chat) =>
      toggleArchiveMutation.mutateAsync({
        chatId: getChatId(chat),
        isArchived: Boolean(chat.isArchived),
      }),
    deleteChat: deleteChatMutation.mutateAsync,
    isDeletingChat: deleteChatMutation.isPending,
  };
}

export default useChats;