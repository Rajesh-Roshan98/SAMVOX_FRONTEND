/**
 * Notification Feed & Unread Counter Hook
 * Manages /api/v1/notifications cache, unread badge counts, and optimistic read/delete mutations.
 */

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import i18n from "@/i18n";
import { notificationApi } from "../api/notificationApi";
import { authStore } from "@/features/auth/store/authStore";
import { queryKeys } from "@/constants/queryKeys";

export function useNotifications({ isReadFilter } = {}) {
  const queryClient = useQueryClient();
  const isAuthenticated = authStore((state) => state.isAuthenticated);

  const listQueryKey = queryKeys.notifications.list(
    1,
    30,
    isReadFilter ?? "all"
  );

  // 1. FETCH NOTIFICATION LIST
  const {
    data: rawFeed,
    isLoading,
    isFetching,
    error,
    refetch,
  } = useQuery({
    queryKey: listQueryKey,
    queryFn: () =>
      notificationApi.getNotifications({
        page: 1,
        limit: 30,
        ...(typeof isReadFilter === "boolean" ? { isRead: isReadFilter } : {}),
      }),
    enabled: isAuthenticated,
    staleTime: 1000 * 30,
  });

  const notifications = Array.isArray(rawFeed)
    ? rawFeed
    : Array.isArray(rawFeed?.notifications)
    ? rawFeed.notifications
    : [];

  // 2. FETCH UNREAD COUNT
  const { data: unreadData } = useQuery({
    queryKey: queryKeys.notifications.unreadCount(),
    queryFn: () => notificationApi.getUnreadCount(),
    enabled: isAuthenticated,
    staleTime: 1000 * 30,
  });

  const unreadCount =
    typeof unreadData === "number"
      ? unreadData
      : Number(unreadData?.unreadCount ?? 0);

  // 3. MARK SINGLE AS READ (OPTIMISTIC)
  const markAsReadMutation = useMutation({
    mutationFn: (notificationId) => notificationApi.markAsRead(notificationId),
    onMutate: async (notificationId) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.notifications.all() });

      let wasUnread = false;

      queryClient.setQueriesData({ queryKey: queryKeys.notifications.all() }, (old) => {
        if (!old) return old;
        const updateList = (list) =>
          list.map((item) => {
            const id = item.id || item._id;
            if (id === notificationId) {
              if (!item.isRead) wasUnread = true;
              return { ...item, isRead: true, readAt: new Date().toISOString() };
            }
            return item;
          });

        if (Array.isArray(old)) return updateList(old);
        if (Array.isArray(old.notifications)) {
          return { ...old, notifications: updateList(old.notifications) };
        }
        return old;
      });

      if (wasUnread) {
        queryClient.setQueryData(queryKeys.notifications.unreadCount(), (old) => {
          const prev = typeof old === "number" ? old : Number(old?.unreadCount ?? 0);
          const next = Math.max(0, prev - 1);
          return typeof old === "object" && old !== null
            ? { ...old, unreadCount: next }
            : { unreadCount: next };
        });
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all() });
    },
  });

  // 4. MARK ALL AS READ (OPTIMISTIC)
  const markAllAsReadMutation = useMutation({
    mutationFn: () => notificationApi.markAllAsRead(),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: queryKeys.notifications.all() });

      const previousLists = queryClient.getQueriesData({
        queryKey: queryKeys.notifications.all(),
      });
      const previousUnread = queryClient.getQueryData(
        queryKeys.notifications.unreadCount()
      );

      queryClient.setQueriesData({ queryKey: queryKeys.notifications.all() }, (old) => {
        if (!old) return old;
        const markReadList = (list) =>
          list.map((item) => ({
            ...item,
            isRead: true,
            readAt: item.readAt || new Date().toISOString(),
          }));

        if (Array.isArray(old)) return markReadList(old);
        if (Array.isArray(old.notifications)) {
          return { ...old, notifications: markReadList(old.notifications) };
        }
        return old;
      });

      queryClient.setQueryData(queryKeys.notifications.unreadCount(), (old) =>
        typeof old === "object" && old !== null
          ? { ...old, unreadCount: 0 }
          : { unreadCount: 0 }
      );

      return { previousLists, previousUnread };
    },
    onSuccess: () => {
      toast.success(i18n.t("notifications.toasts.markAllReadSuccess"));
    },
    onError: (err, _, context) => {
      if (context?.previousLists) {
        context.previousLists.forEach(([key, data]) => {
          queryClient.setQueryData(key, data);
        });
      }
      if (context?.previousUnread !== undefined) {
        queryClient.setQueryData(
          queryKeys.notifications.unreadCount(),
          context.previousUnread
        );
      }
      toast.error(i18n.t("toast.titles.markNotificationsReadFailed"), {
        description: err?.message,
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all() });
    },
  });

  // 5. DELETE SINGLE NOTIFICATION
  const deleteNotificationMutation = useMutation({
    mutationFn: (notificationId) => notificationApi.deleteNotification(notificationId),
    onMutate: async (notificationId) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.notifications.all() });

      let deletedUnread = false;

      queryClient.setQueriesData({ queryKey: queryKeys.notifications.all() }, (old) => {
        if (!old) return old;
        const filterList = (list) =>
          list.filter((item) => {
            const id = item.id || item._id;
            if (id === notificationId) {
              if (!item.isRead) deletedUnread = true;
              return false;
            }
            return true;
          });

        if (Array.isArray(old)) return filterList(old);
        if (Array.isArray(old.notifications)) {
          return { ...old, notifications: filterList(old.notifications) };
        }
        return old;
      });

      if (deletedUnread) {
        queryClient.setQueryData(queryKeys.notifications.unreadCount(), (old) => {
          const prev = typeof old === "number" ? old : Number(old?.unreadCount ?? 0);
          const next = Math.max(0, prev - 1);
          return typeof old === "object" && old !== null
            ? { ...old, unreadCount: next }
            : { unreadCount: next };
        });
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all() });
    },
  });

  // 6. CLEAR ALL NOTIFICATIONS
  const clearAllMutation = useMutation({
    mutationFn: () => notificationApi.clearAllNotifications(),
    onSuccess: () => {
      queryClient.setQueriesData({ queryKey: queryKeys.notifications.all() }, (old) => {
        if (Array.isArray(old)) return [];
        if (old && Array.isArray(old.notifications)) {
          return { ...old, notifications: [] };
        }
        return old;
      });
      queryClient.setQueryData(queryKeys.notifications.unreadCount(), {
        unreadCount: 0,
      });
      toast.success(i18n.t("notifications.toasts.clearAllSuccess"));
    },
    onError: (err) => {
      toast.error(i18n.t("toast.titles.clearNotificationsFailed"), { description: err.message });
    },
  });

  return {
    notifications,
    unreadCount,
    isLoading,
    isFetching,
    error,
    refetch,
    markAsRead: markAsReadMutation.mutateAsync,
    markAllAsRead: markAllAsReadMutation.mutateAsync,
    isMarkingAllRead: markAllAsReadMutation.isPending,
    deleteNotification: deleteNotificationMutation.mutateAsync,
    clearAllNotifications: clearAllMutation.mutateAsync,
    isClearingAll: clearAllMutation.isPending,
  };
}

export default useNotifications;