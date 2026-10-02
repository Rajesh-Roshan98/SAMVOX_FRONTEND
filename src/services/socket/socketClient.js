/**
 * SAMVOX Real-Time WebSocket Client & Event Dispatcher
 * Synchronizes real-time socket events & operational constants with backend configuration
 * using the canonical apiClient before establishing WebSocket connections.
 */

import { io } from "socket.io-client";
import { apiClient } from "@/services/api/apiClient";
import { SERVER_ROOT_URL, API_ENDPOINTS } from "@/constants/apiConstants";
import { syncAppConstantsWithBackend } from "@/constants/appConstants";
import { SOCKET_EVENTS, syncSocketEventsWithBackend } from "@/constants/socketEvents";
import { logger } from "@/utils/logger";

let socket = null;
let isConfigSynced = false;

/**
 * Ensures backend operational limits and socket event definitions are synchronized
 * via the canonical apiClient before any real-time connection or listeners are bound.
 * @returns {Promise<boolean>}
 */
export async function syncSocketConfig() {
  if (isConfigSynced) return true;

  try {
    // 1. Fetch system configuration through the canonical apiClient (unwraps data.data automatically)
    const serverConfig = await apiClient.get(API_ENDPOINTS.CONFIG);

    if (serverConfig && typeof serverConfig === "object") {
      // 2. Hydrate operational limits & validation bounds
      syncAppConstantsWithBackend(serverConfig);

      // 3. Hydrate live Socket.IO wire protocol event mappings
      if (serverConfig.SOCKET_EVENTS && typeof serverConfig.SOCKET_EVENTS === "object") {
        syncSocketEventsWithBackend(serverConfig.SOCKET_EVENTS);
      }

      isConfigSynced = true;
      logger.debug("SocketClient", "System config & socket events synchronized via apiClient.");
    }
    return true;
  } catch (error) {
    logger.warn(
      "SocketClient",
      "Unable to fetch remote config via apiClient; continuing with local fallback dictionary.",
      error?.message
    );
    return false;
  }
}

/**
 * Initializes and connects the Socket.IO client instance.
 * Automatically synchronizes backend event contracts before connection.
 * @param {string} [authToken] - Optional JWT bearer token for handshake authentication
 * @returns {Promise<import("socket.io-client").Socket>}
 */
export async function initSocket(authToken = null) {
  // Ensure config & socket event dictionary are synchronized before connecting
  await syncSocketConfig();

  if (socket && socket.connected) {
    return socket;
  }

  const socketOptions = {
    autoConnect: true,
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    timeout: 15000,
    transports: ["websocket", "polling"],
  };

  if (authToken) {
    socketOptions.auth = { token: authToken };
  }

  // Uses clean SERVER_ROOT_URL derived from single VITE_API_BASE_URL
  socket = io(SERVER_ROOT_URL, socketOptions);

  socket.on(SOCKET_EVENTS.CONNECT, () => {
    logger.info("SocketClient", `Connected to SAMVOX real-time server with ID: ${socket.id}`);
  });

  socket.on(SOCKET_EVENTS.CONNECT_ERROR, (err) => {
    logger.warn("SocketClient", "Connection error encountered:", err?.message);
  });

  socket.on(SOCKET_EVENTS.DISCONNECT, (reason) => {
    logger.info("SocketClient", "Disconnected from server:", reason);
  });

  return socket;
}

/**
 * Retrieves the active Socket.IO client instance
 * @returns {import("socket.io-client").Socket | null}
 */
export function getSocket() {
  return socket;
}

/**
 * Disconnects and destroys the active socket instance (e.g. on logout)
 */
export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
    logger.info("SocketClient", "Socket instance disconnected and cleaned up.");
  }
}

export { socket };
