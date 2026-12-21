/**
 * Master Real-Time Socket Event Handlers
 * Synchronizes incoming socket events with TanStack Query and Zustand cache.
 */

import { SOCKET_EVENTS } from "@/constants/socketEvents";
import { queryKeys } from "@/constants/queryKeys";
import { authStore } from "@/features/auth/store/authStore";
import { chatStore } from "@/features/chat/store/chatStore";
import { deviceStorage } from "@/services/storage/deviceStorage";
import { clearCsrfToken } from "@/services/api/apiClient";
import { socketClient } from "@/services/socket/socketClient";
import { toast } from "sonner";
import i18n from "@/i18n";
import { logger } from "@/utils/logger";
import { playSound } from "@/utils/soundManager";

/**
 * Registers all standardized domain listeners on the active socket.
 * @param {import("socket.io-client").Socket} socket
 * @param {import("@tanstack/react-query").QueryClient} queryClient
 */
export function registerSocketHandlers(socket, queryClient) {
  if (!socket || !queryClient) return;

  // ========================================================
  // 1. PRESENCE SYNCHRONIZATION
  // ========================================================
  const updateChatListPresence = (targetUserId, isOnline, lastSeen) => {
    queryClient.setQueryData(queryKeys.chats.list(), (oldChats) => {
      if (!Array.isArray(oldChats)) return oldChats;
      return oldChats.map((chat) => {
        const peerId =
          chat.participant?._id ||
          chat.participant?.id ||
          chat.otherUser?._id ||
          chat.otherUser?.id;

        if (peerId && peerId.toString() === targetUserId.toString()) {
          return {
            ...chat,
            isOnline,
            lastSeen,
            participant: chat.participant ? { ...chat.participant, isOnline, lastSeen } : chat.participant,
            otherUser: chat.otherUser ? { ...chat.otherUser, isOnline, lastSeen } : chat.otherUser,
          };
        }
        return chat;
      });
    });
  };

  socket.on(SOCKET_EVENTS.USER_ONLINE, (payload) => {
    // Payload from connectionHandler: { userId, isOnline: true, lastSeen: null }
    if (!payload?.userId) return;

    queryClient.setQueryData(queryKeys.users.presence([payload.userId]), () => ({
      userId: payload.userId,
      isOnline: true,
      lastSeen: null,
    }));

    updateChatListPresence(payload.userId, true, null);
  });

  socket.on(SOCKET_EVENTS.USER_OFFLINE, (payload) => {
    // Payload from disconnectHandler: { userId, isOnline: false, lastSeen: Date }
    if (!payload?.userId) return;

    const lastSeen = payload.lastSeen || new Date().toISOString();

    queryClient.setQueryData(queryKeys.users.presence([payload.userId]), () => ({
      userId: payload.userId,
      isOnline: false,
      lastSeen,
    }));

    updateChatListPresence(payload.userId, false, lastSeen);
  });

  // ========================================================
  // 2. REAL-TIME MESSAGING INBOX & TIMELINE
  // ========================================================
  socket.on(SOCKET_EVENTS.MESSAGE_RECEIVED, (message) => {
    const targetChatId = message?.targetId || message?.chatId;
    if (!message || !targetChatId) return;

    const incomingId = message.id || message._id;
    const currentUser = authStore.getState().user;
    const currentUserId = currentUser?.id || currentUser?._id;
    const senderId =
      message.senderId ||
      message.sender?.id ||
      message.sender?._id ||
      (typeof message.sender === "string" ? message.sender : null);
    const isFromSelf = Boolean(
      currentUserId && senderId && senderId.toString() === currentUserId.toString()
    );

    // Acknowledge delivery to sender when another user's message reaches this active client
    if (!isFromSelf && incomingId) {
      socket.emit(SOCKET_EVENTS.MESSAGE_DELIVERED, {
        targetId: targetChatId,
        messageId: incomingId,
      });
      const isSoundEnabled =
        queryClient.getQueryData(queryKeys.settings.all())?.notifications?.sound !== false;
      const isGroup = Boolean(message.isGroupChat || message.targetModel === "Group");
      playSound(isGroup ? "group" : "incoming", isSoundEnabled);
    }

    // A. Update Active Chat Infinite Message Timeline
    queryClient.setQueryData(
      queryKeys.messages.infinite(targetChatId),
      (oldData) => {
        if (!oldData || !oldData.pages) return oldData;

        const messageExists = oldData.pages.some((page) =>
          page?.messages?.some((m) => (m.id || m._id) === incomingId)
        );

        if (messageExists) return oldData;

        const updatedPages = [...oldData.pages];
        const firstPage = { ...updatedPages[0] };
        firstPage.messages = [message, ...(firstPage.messages || [])];
        updatedPages[0] = firstPage;

        return { ...oldData, pages: updatedPages };
      }
    );

    // B. Update Chat List Snippet and Unread Counts
    const activeChatId = chatStore.getState().activeChatId;
    let chatFoundInList = false;

    queryClient.setQueryData(queryKeys.chats.list(), (oldChats) => {
      if (!Array.isArray(oldChats)) return oldChats;

      return oldChats.map((chat) => {
        if ((chat.id || chat._id) === targetChatId) {
          chatFoundInList = true;
          const prevLastId = chat.lastMessage?.id || chat.lastMessage?._id;
          const alreadyProcessed = Boolean(incomingId && prevLastId === incomingId);
          const isViewingChat = activeChatId === targetChatId;

          let nextUnread = chat.unreadCount || 0;
          if (isViewingChat) {
            nextUnread = 0;
          } else if (!isFromSelf && !alreadyProcessed) {
            nextUnread += 1;
          }

          return {
            ...chat,
            lastMessage: message,
            unreadCount: nextUnread,
            updatedAt: message.createdAt || new Date().toISOString(),
          };
        }
        return chat;
      });
    });

    if (!chatFoundInList) {
      queryClient.invalidateQueries({ queryKey: queryKeys.chats.list() });
    }
  });

  // Sync live message edits, soft-deletes, and reactions into active timeline cache
  const patchMessageInCache = (payload) => {
    const targetChatId = payload?.targetId || payload?.chatId;
    const msgId = payload?.id || payload?._id || payload?.messageId;
    if (!targetChatId || !msgId) return;

    queryClient.setQueryData(
      queryKeys.messages.infinite(targetChatId),
      (oldData) => {
        if (!oldData || !oldData.pages) return oldData;
        return {
          ...oldData,
          pages: oldData.pages.map((page) => ({
            ...page,
            messages: (page.messages || []).map((m) =>
              (m.id || m._id) === msgId ? { ...m, ...payload } : m
            ),
          })),
        };
      }
    );
  };

  socket.on(SOCKET_EVENTS.MESSAGE_EDITED, patchMessageInCache);
  socket.on(SOCKET_EVENTS.MESSAGE_DELETED, patchMessageInCache);
  socket.on(SOCKET_EVENTS.MESSAGE_REACTION, patchMessageInCache);

  // Sync live delivery (double grey tick) and seen (double blue tick) receipts
  const applyReceiptStatus = (payload, statusField) => {
    const targetChatId = payload?.targetId || payload?.chatId;
    const msgId = payload?.messageId || payload?.id || payload?._id;
    if (!targetChatId) return;

    const mergeStatus = (msg) => {
      const nextStatus = { ...(msg.status || {}), delivered: true };
      if (statusField === "seen") nextStatus.seen = true;
      return { ...msg, status: nextStatus };
    };

    queryClient.setQueryData(
      queryKeys.messages.infinite(targetChatId.toString()),
      (oldData) => {
        if (!oldData || !oldData.pages) return oldData;
        return {
          ...oldData,
          pages: oldData.pages.map((page) => ({
            ...page,
            messages: (page.messages || []).map((m) =>
              !msgId || (m.id || m._id) === msgId ? mergeStatus(m) : m
            ),
          })),
        };
      }
    );

    queryClient.setQueryData(queryKeys.chats.list(), (oldChats) => {
      if (!Array.isArray(oldChats)) return oldChats;
      return oldChats.map((chat) => {
        if ((chat.id || chat._id) !== targetChatId.toString()) return chat;
        if (!chat.lastMessage || typeof chat.lastMessage !== "object") return chat;
        const lastId = chat.lastMessage.id || chat.lastMessage._id;
        if (msgId && lastId && lastId !== msgId) return chat;
        return { ...chat, lastMessage: mergeStatus(chat.lastMessage) };
      });
    });
  };

  socket.on(SOCKET_EVENTS.MESSAGE_DELIVERED, (payload) =>
    applyReceiptStatus(payload, "delivered")
  );
  socket.on(SOCKET_EVENTS.MESSAGE_SEEN, (payload) =>
    applyReceiptStatus(payload, "seen")
  );

  // ========================================================
  // 3. REMOTE MULTI-DEVICE SESSION TERMINATION
  // ========================================================
  const handleRemoteRevocation = (payload) => {
    const currentDeviceId = deviceStorage.getOrCreateDeviceId();

    // Check if revocation was targeted at this hardware device or global
    const isTargetedToThisDevice =
      payload?.deviceId === currentDeviceId ||
      !payload?.deviceId; // Null deviceId implies all sessions revoked

    if (isTargetedToThisDevice) {
      logger.warn("SocketHandlers", "Remote session eviction order received.");
      toast.error(i18n.t("socket.sessionRevokedTitle"), {
        description: i18n.t("socket.sessionRevokedDesc"),
      });

      // Tear down local state immediately
      socketClient.disconnectSocket();
      clearCsrfToken();
      authStore.getState().logout();
      chatStore.getState().resetChatState?.();
      queryClient.clear();
      if (typeof sessionStorage !== "undefined") sessionStorage.clear();
      window.location.assign("/login");
    } else {
      // Invalidate active session management list for the current user
      const activeUser = authStore.getState().user;
      const activeUserId = activeUser?.id || activeUser?._id || null;
      queryClient.invalidateQueries({
        queryKey: activeUserId
          ? queryKeys.sessions.list(activeUserId)
          : queryKeys.sessions.all(),
      });
    }
  };

  socket.on(SOCKET_EVENTS.SESSION_REVOKED, handleRemoteRevocation);

  // ========================================================
  // 4. RATE LIMITING & SECURITY FEEDBACK
  // ========================================================
  socket.on(SOCKET_EVENTS.SOCKET_RATE_LIMITED, () => {
    toast.warning(i18n.t("socket.rateLimitTitle"), {
      description: i18n.t("socket.rateLimitDesc"),
    });
  });

  // ========================================================
  // 5. GROUP COMMUNITY & ROLE SYNCHRONIZATION
  // ========================================================
  const GROUP_SYNC_EVENTS = [
    SOCKET_EVENTS.GROUP_UPDATED,
    SOCKET_EVENTS.GROUP_MEMBER_ADDED,
    SOCKET_EVENTS.GROUP_MEMBER_REMOVED,
    SOCKET_EVENTS.GROUP_MEMBER_LEFT,
    SOCKET_EVENTS.GROUP_ADMIN_ADDED,
    SOCKET_EVENTS.GROUP_ADMIN_REMOVED,
    SOCKET_EVENTS.GROUP_OWNER_CHANGED,
  ].filter(Boolean);

  const handleGroupSync = (payload) => {
    const targetGroupId = payload?.groupId || payload?.id || payload?._id;
    if (targetGroupId) {
      queryClient.invalidateQueries({
        queryKey: queryKeys.groups.detail(targetGroupId),
      });
    }
    queryClient.invalidateQueries({ queryKey: queryKeys.groups.all() });
    queryClient.invalidateQueries({ queryKey: queryKeys.chats.list() });
  };

  GROUP_SYNC_EVENTS.forEach((eventName) => {
    socket.on(eventName, handleGroupSync);
  });

  socket._groupSyncEvents = GROUP_SYNC_EVENTS;

  // ========================================================
  // 6. REAL-TIME NOTIFICATIONS & CROSS-DEVICE SETTINGS SYNC
  // ========================================================
  const notificationEvent = SOCKET_EVENTS.NOTIFICATION_NEW || "notification:new";
  socket.on(notificationEvent, (notification) => {
    if (!notification) return;
    const isSoundEnabled =
      queryClient.getQueryData(queryKeys.settings.all())?.notifications?.sound !== false;
    playSound("notification", isSoundEnabled);

    // Prepend incoming notification into all cached list variants
    queryClient.setQueriesData(
      { queryKey: queryKeys.notifications.all() },
      (old) => {
        if (!old) return old;
        const incomingId = notification.id || notification._id;

        if (Array.isArray(old)) {
          if (old.some((n) => (n.id || n._id) === incomingId)) return old;
          return [notification, ...old];
        }

        if (Array.isArray(old.notifications)) {
          if (old.notifications.some((n) => (n.id || n._id) === incomingId)) {
            return old;
          }
          return {
            ...old,
            notifications: [notification, ...old.notifications],
          };
        }

        return old;
      }
    );

    // Increment unread notification badge count
    queryClient.setQueryData(queryKeys.notifications.unreadCount(), (old) => {
      const prev = typeof old === "number" ? old : Number(old?.unreadCount ?? 0);
      const next = prev + 1;
      return typeof old === "object" && old !== null
        ? { ...old, unreadCount: next }
        : { unreadCount: next };
    });

    const ALLOWED_TOAST_NOTIFICATION_TYPES = new Set([
      "message",
      "new_message",
      "mention",
      "user_mentioned",
      "reply",
      "message_reply",
      "chat_created",
      "group_invite",
      "group_join_request",
      "group_join_approved",
      "group_request_approved",
      "group_request_rejected",
      "added_to_group",
      "removed_from_group",
      "group_role_updated",
      "group_ownership_transferred",
      "security_alert",
      "new_device_login",
    ]);
    const notifType = (notification.type || "").toString().toLowerCase();
    const notifCategory = (notification.category || "").toString().toLowerCase();
    const isAllowedToast =
      ALLOWED_TOAST_NOTIFICATION_TYPES.has(notifType) ||
      ALLOWED_TOAST_NOTIFICATION_TYPES.has(notifCategory);

    if (notification.title && isAllowedToast) {
      toast.info(notification.title, {
        description: notification.body || undefined,
      });
    }
  });

  const notificationReadEvent = SOCKET_EVENTS.NOTIFICATION_READ || "notification:read";
  socket.on(notificationReadEvent, (payload) => {
    const readId = payload?.notificationId || payload?.id || payload?._id;
    if (readId) {
      queryClient.setQueriesData({ queryKey: queryKeys.notifications.all() }, (old) => {
        if (!old) return old;
        const markRead = (list) =>
          list.map((n) => ((n.id || n._id) === readId ? { ...n, isRead: true } : n));
        if (Array.isArray(old)) return markRead(old);
        if (Array.isArray(old.notifications)) {
          return { ...old, notifications: markRead(old.notifications) };
        }
        return old;
      });
    }
    if (typeof payload?.unreadCount === "number") {
      queryClient.setQueryData(queryKeys.notifications.unreadCount(), {
        unreadCount: payload.unreadCount,
      });
    } else {
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications.unreadCount() });
    }
  });

  const notificationDeletedEvent = SOCKET_EVENTS.NOTIFICATION_DELETED || "notification:deleted";
  socket.on(notificationDeletedEvent, (payload) => {
    const deletedId = payload?.notificationId || payload?.id || payload?._id;
    if (deletedId) {
      queryClient.setQueriesData({ queryKey: queryKeys.notifications.all() }, (old) => {
        if (!old) return old;
        const removeItem = (list) => list.filter((n) => (n.id || n._id) !== deletedId);
        if (Array.isArray(old)) return removeItem(old);
        if (Array.isArray(old.notifications)) {
          return { ...old, notifications: removeItem(old.notifications) };
        }
        return old;
      });
    }
    if (typeof payload?.unreadCount === "number") {
      queryClient.setQueryData(queryKeys.notifications.unreadCount(), {
        unreadCount: payload.unreadCount,
      });
    } else {
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications.unreadCount() });
    }
  });

  const notificationCountEvent =
    SOCKET_EVENTS.NOTIFICATION_COUNT_UPDATED || "notification:count_updated";
  socket.on(notificationCountEvent, (payload) => {
    if (typeof payload?.unreadCount === "number") {
      queryClient.setQueryData(queryKeys.notifications.unreadCount(), {
        unreadCount: payload.unreadCount,
      });
    } else {
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications.unreadCount() });
    }
  });

  const SETTINGS_SYNC_EVENTS = [
    SOCKET_EVENTS.SETTINGS_UPDATED || "settings:updated",
    SOCKET_EVENTS.SETTINGS_RESET || "settings:reset",
    SOCKET_EVENTS.PRIVACY_UPDATED || "settings:privacy_updated",
  ].filter(Boolean);
  const handleSettingsSync = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.settings.details() });
  };
  SETTINGS_SYNC_EVENTS.forEach((eventName) => {
    socket.on(eventName, handleSettingsSync);
  });
  socket._settingsSyncEvents = SETTINGS_SYNC_EVENTS;
}

/**
- Removes all domain listeners from the socket instance.
- @param {import("socket.io-client").Socket} socket
 */
export function unregisterSocketHandlers(socket) {
  if (!socket) return;
  socket.off(SOCKET_EVENTS.USER_ONLINE);
  socket.off(SOCKET_EVENTS.USER_OFFLINE);
  socket.off(SOCKET_EVENTS.MESSAGE_RECEIVED);
  socket.off(SOCKET_EVENTS.MESSAGE_EDITED);
  socket.off(SOCKET_EVENTS.MESSAGE_DELETED);
  socket.off(SOCKET_EVENTS.MESSAGE_REACTION);
  socket.off(SOCKET_EVENTS.MESSAGE_DELIVERED);
  socket.off(SOCKET_EVENTS.MESSAGE_SEEN);
  socket.off(SOCKET_EVENTS.SESSION_REVOKED);
  socket.off(SOCKET_EVENTS.SOCKET_RATE_LIMITED);
  socket.off(SOCKET_EVENTS.NOTIFICATION_NEW || "notification:new");
  socket.off(SOCKET_EVENTS.NOTIFICATION_READ || "notification:read");
  socket.off(SOCKET_EVENTS.NOTIFICATION_DELETED || "notification:deleted");
  socket.off(SOCKET_EVENTS.NOTIFICATION_COUNT_UPDATED || "notification:count_updated");

  if (Array.isArray(socket._settingsSyncEvents)) {
    socket._settingsSyncEvents.forEach((eventName) => socket.off(eventName));
  }

  if (Array.isArray(socket._groupSyncEvents)) {
    socket._groupSyncEvents.forEach((eventName) => socket.off(eventName));
  }
}