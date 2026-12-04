/**
 * Global Real-Time Socket Provider
 * Synchronizes Socket.IO lifecycle with authentication state and React tree.
 */

import { createContext, useEffect, useState, useMemo } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { authStore } from "@/features/auth/store/authStore";
import { socketClient } from "@/services/socket/socketClient";
import { reconnectManager } from "@/services/socket/reconnectManager";
import { registerSocketHandlers, unregisterSocketHandlers } from "@/services/socket/socketHandlers";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";

// eslint-disable-next-line react-refresh/only-export-components
export const SocketContext = createContext({
  socket: null,
  isConnected: false,
  connectionStatus: "disconnected", // "connected" | "connecting" | "reconnecting" | "disconnected"
});

export function SocketProvider({ children }) {
  const queryClient = useQueryClient();
  const isOnline = useOnlineStatus();
  const isAuthenticated = authStore((state) => state.isAuthenticated);
  const accessToken = authStore((state) => state.accessToken);

  const [socket, setSocket] = useState(null);
  const [connectionStatus, setConnectionStatus] = useState("disconnected");

  useEffect(() => {
    // Only connect if the user is authenticated and the client is online
    if (!isAuthenticated || !accessToken || !isOnline) {
      const existingSocket = socketClient.getSocket?.();
      if (existingSocket) {
        unregisterSocketHandlers(existingSocket);
        socketClient.disconnectSocket();
      }
      reconnectManager.clear();
      queueMicrotask(() => {
        setSocket(null);
        setConnectionStatus("disconnected");
      });
      return;
    }

    // 1. Initialize or connect singleton socket
    const activeSocket = socketClient.connectSocket();
    if (!activeSocket) return;

    // 2. Initialize Reconnection Manager
    reconnectManager.initialize(activeSocket, (status) => {
      setConnectionStatus(status);
    });

    // 3. Register Domain Query Handlers
    registerSocketHandlers(activeSocket, queryClient);

    // 4. Initial status sync via microtask to avoid synchronous effect cascading renders
    queueMicrotask(() => {
      setSocket(activeSocket);
      setConnectionStatus(activeSocket.connected ? "connected" : "connecting");
    });

    return () => {
      unregisterSocketHandlers(activeSocket);
      reconnectManager.uninitialize(activeSocket);
    };
  }, [isAuthenticated, accessToken, isOnline, queryClient]);

  const contextValue = useMemo(() => ({
    socket,
    isConnected: connectionStatus === "connected",
    connectionStatus,
  }), [socket, connectionStatus]);

  return (
    <SocketContext.Provider value={contextValue}>
      {children}
    </SocketContext.Provider>
  );
}

export default SocketProvider;