/**
 * React Socket Facade Hook
 * Provides clean access to socket methods and automatic event unbinding.
 */

import { useContext, useEffect, useCallback } from "react";
import { SocketContext } from "@/app/providers/SocketProvider";
import { reconnectManager } from "@/services/socket/reconnectManager";
import { SOCKET_EVENTS } from "@/constants/socketEvents";
import { logger } from "@/utils/logger";

export function useSocket() {
  const context = useContext(SocketContext);

  if (!context) {
    throw new Error("useSocket must be consumed within a <SocketProvider>.");
  }

  const { socket, isConnected, connectionStatus } = context;

  /**
   * Safely emits an event only if the socket is connected.
   */
  const emit = useCallback(
    (eventName, data, ackCallback) => {
      if (!socket || !socket.connected) {
        logger.warn("useSocket", `Dropped event '${eventName}': Socket not connected.`);
        return false;
      }
      socket.emit(eventName, data, ackCallback);
      return true;
    },
    [socket]
  );

  /**
   * Joins a conversation room and registers it with the reconnect manager.
   */
  const joinChatRoom = useCallback(
    (chatId) => {
      if (!chatId) return;
      reconnectManager.trackRoom(chatId);
      emit(SOCKET_EVENTS.JOIN_ACTIVE_CHATS, [chatId], []);
    },
    [emit]
  );

  /**
   * Leaves a conversation room and untracks it.
   */
  const leaveChatRoom = useCallback(
    (chatId) => {
      if (!chatId) return;
      reconnectManager.untrackRoom(chatId);
      emit(SOCKET_EVENTS.LEAVE_ACTIVE_CHATS, [chatId], []);
    },
    [emit]
  );

  return {
    socket,
    isConnected,
    connectionStatus,
    emit,
    joinChatRoom,
    leaveChatRoom,
  };
}

/**
 * Utility hook that binds a socket listener on mount and unbinds on unmount.
 * Prevents memory leaks and duplicate listeners in feature components.
 */
export function useSocketEvent(eventName, handler) {
  const { socket } = useSocket();

  useEffect(() => {
    if (!socket || !eventName || typeof handler !== "function") return;

    socket.on(eventName, handler);

    return () => {
      socket.off(eventName, handler);
    };
  }, [socket, eventName, handler]);
}

export default useSocket;