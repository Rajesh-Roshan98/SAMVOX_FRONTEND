/**
 * Socket Reconnection & Channel State Engine
 * Handles connection backoff, room caching, and room re-subscriptions.
 */

import { SOCKET_EVENTS } from "@/constants/socketEvents";
import { logger } from "@/utils/logger";

class ReconnectManager {
  constructor() {
    this.activeRooms = new Set();
    this.isReconnecting = false;
    this.reconnectAttempts = 0;
  }

  /**
   * Binds lifecycle observers to the raw socket instance.
   * @param {import("socket.io-client").Socket} socket
   * @param {Function} onStatusChange - Notifies state changes to UI
   */
  initialize(socket, onStatusChange = () => {}) {
    if (!socket) return;

    socket.on(SOCKET_EVENTS.CONNECT, () => {
      this.reconnectAttempts = 0;
      this.isReconnecting = false;
      onStatusChange("connected");
      logger.info("ReconnectManager", `Connected successfully (ID: ${socket.id})`);

      // Re-subscribe to all previously joined active chat/group rooms
      this.resubscribeActiveRooms(socket);
    });

    socket.on(SOCKET_EVENTS.DISCONNECT, (reason) => {
      onStatusChange("disconnected");
      logger.warn("ReconnectManager", `Socket disconnected. Reason: ${reason}`);

      if (reason === "io server disconnect") {
        // Explicitly closed by server (e.g. rate limit, auth eviction)
        this.isReconnecting = false;
      } else {
        this.isReconnecting = true;
      }
    });

    socket.on(SOCKET_EVENTS.CONNECT_ERROR, (error) => {
      this.reconnectAttempts += 1;
      onStatusChange("reconnecting");
      logger.error("ReconnectManager", `Connection error: ${error.message} (Attempt ${this.reconnectAttempts})`);
    });

    socket.io.on("reconnect_attempt", (attempt) => {
      this.isReconnecting = true;
      onStatusChange("reconnecting");
      logger.debug("ReconnectManager", `Reconnection attempt #${attempt}`);
    });

    socket.io.on("reconnect_failed", () => {
      this.isReconnecting = false;
      onStatusChange("disconnected");
      logger.error("ReconnectManager", "Reconnection failed: Maximum retry ceiling reached.");
    });
  }

  /**
   * Removes lifecycle observers from the socket instance during effect cleanup.
   * @param {import("socket.io-client").Socket} socket
   */
  uninitialize(socket) {
    if (!socket) return;
    socket.off(SOCKET_EVENTS.CONNECT);
    socket.off(SOCKET_EVENTS.DISCONNECT);
    socket.off(SOCKET_EVENTS.CONNECT_ERROR);
    socket.io?.off("reconnect_attempt");
    socket.io?.off("reconnect_failed");
  }

  /**
   * Tracks an active room for re-subscription.
   * @param {string} roomId
   */
  trackRoom(roomId) {
    if (roomId) {
      this.activeRooms.add(roomId);
    }
  }

  /**
   * Untracks a room when the user leaves a conversation.
   * @param {string} roomId
   */
  untrackRoom(roomId) {
    if (roomId) {
      this.activeRooms.delete(roomId);
    }
  }

  /**
   * Automatically re-emits join events for all open conversations after connection restores.
   * @param {import("socket.io-client").Socket} socket
   */
  resubscribeActiveRooms(socket) {
    if (!socket?.connected || this.activeRooms.size === 0) return;

    const chatIds = Array.from(this.activeRooms);
    logger.info("ReconnectManager", `Re-synchronizing ${chatIds.length} active chat rooms.`);
    socket.emit(SOCKET_EVENTS.JOIN_ACTIVE_CHATS, chatIds, []);
  }

  /**
   * Flushes tracked rooms (e.g., on logout).
   */
  clear() {
    this.activeRooms.clear();
    this.reconnectAttempts = 0;
    this.isReconnecting = false;
  }
}

export const reconnectManager = new ReconnectManager();
export default reconnectManager;