import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { apiClient } from "@/services/api/apiClient";
import { authApi } from "@/features/auth/api/authApi";
import { API_ENDPOINTS } from "@/constants/apiConstants";
import { syncAppConstantsWithBackend } from "@/constants/appConstants";
import { syncSocketEventsWithBackend } from "@/constants/socketEvents";
import { authStore } from "@/features/auth/store/authStore";
import { logger } from "@/utils/logger";
import "@/i18n";
import "@/styles/index.css";
import App from "./App.jsx";

/**
 * Pre-Flight Bootstrap Hydration
 * Uses the canonical apiClient to synchronize backend-authoritative operational limits
 * and socket event dictionaries before React mounts the component tree.
 */
async function bootstrap() {
  try {
    const serverConfig = await apiClient.get(API_ENDPOINTS.CONFIG, { timeout: 3000 });

    if (serverConfig && typeof serverConfig === "object") {
      // 1. Hydrate live operational limits, sizes, and validation constraints
      syncAppConstantsWithBackend(serverConfig);

      // 2. Hydrate live Socket.IO wire protocol event mappings
      if (serverConfig.SOCKET_EVENTS) {
        syncSocketEventsWithBackend(serverConfig.SOCKET_EVENTS);
      }

      logger.debug("Bootstrap", "Application constants and socket contracts synchronized via apiClient.");
    }
  } catch (error) {
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      authStore.getState().setClientOffline(true);
    } else if (error?.code === "SERVICE_UNREACHABLE" || !error?.response) {
      authStore.getState().setServerUnreachable(true);
    }
    // Graceful offline fallback: appConstants.js and socketEvents.js baseline defaults remain active
    logger.warn("Bootstrap", "Backend configuration unreachable. Operating with local baseline defaults.", error?.message);
  }

  // Restore session only when a session hint exists or returning from OAuth/protected routes
  const hasSessionHint = (() => {
    try {
      return localStorage.getItem("samvox_has_session") === "1";
    } catch {
      return false;
    }
  })();

  const isOAuthReturn =
    typeof window !== "undefined" &&
    (window.location.pathname.startsWith("/chat") ||
      window.location.search.includes("oauth"));

  if (!hasSessionHint && !isOAuthReturn) {
    authStore.getState().setInitializing(false);
  } else {
    try {
      const refreshData = await authApi.refreshToken();
      if (refreshData?.accessToken) {
        authStore.getState().setTokens(refreshData.accessToken);
        try {
          localStorage.setItem("samvox_has_session", "1");
        } catch {
          // Ignore storage errors in restricted environments
        }
        if (refreshData.user) {
          authStore.getState().setUser(refreshData.user);
        } else {
          const userProfile = await apiClient.get(API_ENDPOINTS.PROFILE.ME);
          if (userProfile) {
            authStore.getState().setUser(userProfile);
          }
        }
      }
    } catch (authError) {
      if (typeof navigator !== "undefined" && !navigator.onLine) {
        authStore.getState().setClientOffline(true);
        logger.warn("Bootstrap", "Client offline during session hydration. Preserving session intent.");
      } else if (authError?.code === "SERVICE_UNREACHABLE" || (!authError?.response && authError?.request)) {
        authStore.getState().setServerUnreachable(true);
        logger.warn("Bootstrap", "Backend unreachable during session hydration. Preserving session intent.");
      } else {
        authStore.getState().logout();
        logger.debug("Bootstrap", "No active hardware session discovered on cold boot:", authError?.message);
      }
    } finally {
      authStore.getState().setInitializing(false);
    }
  }

  // Mount React root with fully synchronized runtime constants
  createRoot(document.getElementById("root")).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}

bootstrap();