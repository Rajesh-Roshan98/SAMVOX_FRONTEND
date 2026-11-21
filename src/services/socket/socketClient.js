/**
 * SAMVOX Real-Time WebSocket Client & Transport Gateway
 * Handles handshake authentication, token updates, and connection lifecycle.
 */

import { io } from "socket.io-client";
import { SERVER_ROOT_URL } from "@/constants/apiConstants";
import { authStore } from "@/features/auth/store/authStore";
import { deviceStorage } from "@/services/storage/deviceStorage";
import { logger } from "@/utils/logger";

let socket = null;

export const socketClient = {
  /**
   * Initializes and connects the Socket.IO client instance.
   * Hands off token and deviceId in socket.handshake.auth as required by socketAuthMiddleware.js
   * @returns {import("socket.io-client").Socket | null}
   */
  connectSocket() {
    const token = authStore.getState().accessToken;

    if (!token) {
      logger.warn("SocketClient", "Connection aborted: Missing access token in authStore.");
      return null;
    }

    if (socket?.connected) {
      return socket;
    }

    const deviceId = deviceStorage.getOrCreateDeviceId();

    if (socket) {
      socket.auth = { token, deviceId };
      socket.connect();
      return socket;
    }

    logger.info("SocketClient", `Establishing WebSocket bridge to: ${SERVER_ROOT_URL}`);

    socket = io(SERVER_ROOT_URL, {
      transports: ["websocket", "polling"],
      auth: { token, deviceId },
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 10000,
      timeout: 20000,
      withCredentials: true,
    });

    return socket;
  },

  /**
   * Updates auth token during silent token rotation without tearing down the socket.
   * @param {string} newToken
   */
  updateAuthToken(newToken) {
    if (!newToken || !socket) return;
    socket.auth = {
      ...socket.auth,
      token: newToken,
    };
    logger.debug("SocketClient", "Handshake credentials updated with fresh JWT.");
  },

  /**
   * Gracefully terminates and cleans up the active socket instance on logout.
   */
  disconnectSocket() {
    if (socket) {
      logger.info("SocketClient", "Closing active WebSocket connection.");
      socket.removeAllListeners();
      socket.disconnect();
      socket = null;
    }
  },

  /**
   * Retrieves the active Socket.IO client instance.
   * @returns {import("socket.io-client").Socket | null}
   */
  getSocket() {
    return socket;
  },
};

export const { connectSocket, updateAuthToken, disconnectSocket, getSocket } = socketClient;
export default socketClient;