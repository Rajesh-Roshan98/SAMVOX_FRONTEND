import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { apiClient } from './services/api/apiClient';
import { API_ENDPOINTS } from './constants/apiConstants';
import { syncAppConstantsWithBackend } from './constants/appConstants';
import { syncSocketEventsWithBackend } from './constants/socketEvents';
import { logger } from './utils/logger';
import "./styles/index.css";
import App from "./App.jsx";

/**
 * Pre-Flight Bootstrap Hydration
 * Uses the canonical apiClient to synchronize backend-authoritative operational limits
 * and socket event dictionaries before React mounts the component tree.
 */
async function bootstrap() {
  try {
    // Uses apiClient: inherits request tracing headers, baseURL, and auto-unwraps data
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
    // Graceful offline fallback: appConstants.js and socketEvents.js baseline defaults remain active
    logger.warn("Bootstrap", "Backend configuration unreachable. Operating with local baseline defaults.", error?.message);
  }

  // Mount React root with fully synchronized runtime constants
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

bootstrap();
