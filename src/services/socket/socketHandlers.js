/**
 * Master Real-Time Socket Event Handlers
 * Synchronizes incoming socket events with TanStack Query and Zustand cache.
 */

import { SOCKET_EVENTS } from "@/constants/socketEvents";
import { queryKeys } from "@/constants/queryKeys";
import { authStore } from "@/features/auth/store/authStore";
import { deviceStorage } from "@/services/storage/deviceStorage";
import { toast } from "sonner";
import { logger } from "@/utils/logger";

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
  socket.on(SOCKET_EVENTS.USER_ONLINE, (payload) => {
    // Payload from connectionHandler: { userId, isOnline: true, lastSeen: null }
    if (!payload?.userId) return;

    queryClient.setQueryData(queryKeys.users.presence([payload.userId]), () => ({
      userId: payload.userId,
      isOnline: true,
      lastSeen: null,
    }));

    // Invalidate conversation list presence indicators
    queryClient.invalidateQueries({ queryKey: queryKeys.chats.list() });
  });

  socket.on(SOCKET_EVENTS.USER_OFFLINE, (payload) => {
    // Payload from disconnectHandler: { userId, isOnline: false, lastSeen: Date }
    if (!payload?.userId) return;

    queryClient.setQueryData(queryKeys.users.presence([payload.userId]), () => ({
      userId: payload.userId,
      isOnline: false,
      lastSeen: payload.lastSeen || new Date().toISOString(),
    }));

    queryClient.invalidateQueries({ queryKey: queryKeys.chats.list() });
  });

  // ========================================================
  // 2. REAL-TIME MESSAGING INBOX & TIMELINE
  // ========================================================
  socket.on(SOCKET_EVENTS.MESSAGE_RECEIVED, (message) => {
    if (!message || !message.chatId) return;

    const targetChatId = message.chatId;

    // A. Update Active Chat Infinite Message Timeline
    queryClient.setQueryData(
      queryKeys.messages.infinite(targetChatId),
      (oldData) => {
        if (!oldData || !oldData.pages) return oldData;

        // Prevent duplicate insertions
        const messageExists = oldData.pages.some((page) =>
          page?.messages?.some((m) => m._id === message._id || m.id === message.id)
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
    queryClient.setQueryData(queryKeys.chats.list(), (oldChats) => {
      if (!Array.isArray(oldChats)) return oldChats;

      return oldChats.map((chat) => {
        if (chat._id === targetChatId || chat.id === targetChatId) {
          return {
            ...chat,
            lastMessage: message,
            unreadCount: (chat.unreadCount || 0) + 1,
            updatedAt: message.createdAt || new Date().toISOString(),
          };
        }
        return chat;
      });
    });
  });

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
      toast.error("Session Revoked", {
        description: "Your session was terminated remotely from another device.",
      });

      // Tear down local state immediately
      authStore.getState().logout();
      queryClient.clear();
      window.location.assign("/login");
    } else {
      // Invalidate active session management list
      queryClient.invalidateQueries({ queryKey: queryKeys.sessions.list() });
    }
  };

  socket.on(SOCKET_EVENTS.SESSION_REVOKED, handleRemoteRevocation);

  // ========================================================
  // 4. RATE LIMITING & SECURITY FEEDBACK
  // ========================================================
  socket.on(SOCKET_EVENTS.SOCKET_RATE_LIMITED, (payload) => {
    toast.warning("Slow Down", {
      description: payload?.message || "You are transmitting messages too quickly.",
    });
  });
}

/**
 * Removes all domain listeners from the socket instance.
 * @param {import("socket.io-client").Socket} socket
 */
export function unregisterSocketHandlers(socket) {
  if (!socket) return;
  socket.off(SOCKET_EVENTS.USER_ONLINE);
  socket.off(SOCKET_EVENTS.USER_OFFLINE);
  socket.off(SOCKET_EVENTS.MESSAGE_RECEIVED);
  socket.off(SOCKET_EVENTS.SESSION_REVOKED);
  socket.off(SOCKET_EVENTS.SOCKET_RATE_LIMITED);
}