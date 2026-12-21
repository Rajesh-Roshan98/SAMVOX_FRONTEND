/**
 * Master Conversation Timeline Hook (TanStack useInfiniteQuery)
 * Manages paginated message history and optimistic mutations (Edit, Delete, React, Pin, Star).
 */

import { useMemo } from "react";
import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import i18n from "@/i18n";
import { messageApi } from "../api/messageApi";
import { getMessageId } from "../utils/messageHelpers";
import { queryKeys } from "@/constants/queryKeys";
import { APP_CONSTANTS } from "@/constants/appConstants";

const PAGE_LIMIT = APP_CONSTANTS?.PAGINATION?.MESSAGES_LIMIT || 50;

export function useMessages(targetId) {
  const queryClient = useQueryClient();
  const queryKey = queryKeys.messages.infinite(targetId);

  // 1. INFINITE TIMELINE QUERY
  const {
    data,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    error,
    refetch,
  } = useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam = 1 }) =>
      messageApi.getMessagesByTarget(targetId, { page: pageParam, limit: PAGE_LIMIT }),
    enabled: Boolean(targetId),
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage?.hasMore ? (lastPage.page || 1) + 1 : undefined,
    staleTime: 1000 * 30,
  });

  // Flatten paginated responses (newest pages first from API) and sort chronologically (oldest -> newest)
  const messages = useMemo(() => {
    if (!data?.pages) return [];
    const seenIds = new Set();
    const flattened = [];

    data.pages.forEach((page) => {
      const pageMessages = Array.isArray(page?.messages) ? page.messages : [];
      pageMessages.forEach((msg) => {
        const id = getMessageId(msg);
        if (id && !seenIds.has(id)) {
          seenIds.add(id);
          flattened.push(msg);
        }
      });
    });

    return flattened.sort(
      (a, b) => new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime()
    );
  }, [data]);

  // Helper to optimistically update a single message across all cached pages
  const updateMessageInPages = (messageId, updater) => {
    queryClient.setQueryData(queryKey, (oldData) => {
      if (!oldData?.pages) return oldData;
      return {
        ...oldData,
        pages: oldData.pages.map((page) => ({
          ...page,
          messages: (Array.isArray(page?.messages) ? page.messages : []).map((msg) =>
            getMessageId(msg) === messageId ? updater(msg) : msg
          ),
        })),
      };
    });
  };

  // 2. EDIT MESSAGE MUTATION
  const editMutation = useMutation({
    mutationFn: ({ messageId, content }) => messageApi.editMessage(messageId, content),
    onMutate: async ({ messageId, content }) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData(queryKey);
      updateMessageInPages(messageId, (msg) => ({
        ...msg,
        content,
        isEdited: true,
        editedAt: new Date().toISOString(),
      }));
      return { previous };
    },
    onSuccess: (updatedMsg) => {
      const id = getMessageId(updatedMsg);
      if (id) updateMessageInPages(id, (msg) => ({ ...msg, ...updatedMsg }));
      queryClient.invalidateQueries({ queryKey: queryKeys.chats.list() });
    },
    onError: (err, _, context) => {
      if (context?.previous) queryClient.setQueryData(queryKey, context.previous);
      toast.error(i18n.t("toast.titles.editMessageFailed"), { description: err.message });
    },
  });

  // 3. SOFT DELETE MESSAGE MUTATION
  const deleteMutation = useMutation({
    mutationFn: ({ messageId, deletedForEveryone = false }) =>
      messageApi.deleteMessage(messageId, deletedForEveryone),
    onMutate: async ({ messageId, deletedForEveryone }) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData(queryKey);

      if (deletedForEveryone) {
        updateMessageInPages(messageId, (msg) => ({
          ...msg,
          deletedForEveryone: true,
          content: i18n.t("chat.message.deleted"),
          mediaUrl: null,
          attachments: [],
        }));
      } else {
        // Delete for me removes the bubble from local timeline
        queryClient.setQueryData(queryKey, (oldData) => {
          if (!oldData?.pages) return oldData;
          return {
            ...oldData,
            pages: oldData.pages.map((page) => ({
              ...page,
              messages: (page.messages || []).filter((m) => getMessageId(m) !== messageId),
            })),
          };
        });
      }
      return { previous };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.chats.list() });
    },
    onError: (err, _, context) => {
      if (context?.previous) queryClient.setQueryData(queryKey, context.previous);
      toast.error(i18n.t("toast.titles.deleteMessageFailed"), { description: err.message });
    },
  });

  // 4. REACTION TOGGLE MUTATION
  const reactionMutation = useMutation({
    mutationFn: ({ messageId, emoji, hasReacted }) =>
      hasReacted
        ? messageApi.removeReaction(messageId, emoji)
        : messageApi.reactToMessage(messageId, emoji),
    onSuccess: (updatedMsg) => {
      const id = getMessageId(updatedMsg);
      if (id) updateMessageInPages(id, (msg) => ({ ...msg, ...updatedMsg }));
    },
    onError: (err) => {
      toast.error(i18n.t("toast.titles.reactFailed"), { description: err.message });
    },
  });

  // 5. PIN / UNPIN MESSAGE MUTATION
  const pinMutation = useMutation({
    mutationFn: ({ messageId, pinned }) => messageApi.pinMessage(messageId, pinned),
    onMutate: async ({ messageId, pinned }) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData(queryKey);
      updateMessageInPages(messageId, (msg) => ({ ...msg, pinned }));
      return { previous };
    },
    onSuccess: (_, { pinned }) => {
      toast.success(
        pinned ? i18n.t("toast.success.pinned") : i18n.t("toast.success.unpinned")
      );
    },
    onError: (err, _, context) => {
      if (context?.previous) queryClient.setQueryData(queryKey, context.previous);
      toast.error(i18n.t("toast.titles.pinMessageFailed"), { description: err.message });
    },
  });

  // 6. STAR / UNSTAR MESSAGE MUTATION
  const starMutation = useMutation({
    mutationFn: ({ messageId, starred }) => messageApi.starMessage(messageId, starred),
    onSuccess: (updatedMsg, { starred }) => {
      const id = getMessageId(updatedMsg);
      if (id) updateMessageInPages(id, (msg) => ({ ...msg, ...updatedMsg }));
      toast.success(
        starred ? i18n.t("toast.success.starred") : i18n.t("toast.success.unstarred")
      );
    },
    onError: (err) => {
      toast.error(i18n.t("toast.titles.starMessageFailed"), { description: err.message });
    },
  });

  return {
    messages,
    isLoading,
    isFetchingNextPage,
    hasNextPage: Boolean(hasNextPage),
    fetchNextPage,
    error,
    refetch,
    // Mutations
    editMessage: editMutation.mutateAsync,
    isEditing: editMutation.isPending,
    deleteMessage: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
    toggleReaction: reactionMutation.mutateAsync,
    togglePin: pinMutation.mutateAsync,
    toggleStar: starMutation.mutateAsync,
  };
}

export default useMessages;