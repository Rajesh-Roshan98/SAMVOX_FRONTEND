import { useEffect } from "react";
import { QueryProvider } from "@/app/providers/QueryProvider";
import { useTranslation } from "react-i18next";
import { ThemeProvider } from "@/app/providers/ThemeProvider";
import { ToastProvider } from "@/app/providers/ToastProvider";
import { SocketProvider } from "@/app/providers/SocketProvider";
import AppRouter from "@/app/router/AppRouter";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import { useServerHealth } from "@/hooks/useServerHealth";
import { ServerWakeupScreen } from "@/components/common/ServerWakeupScreen";
import { authStore } from "@/features/auth/store/authStore";
import { WifiOff } from "lucide-react";

function AmbientOfflineBanner() {
  const { t } = useTranslation();
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <aside
      role="status"
      aria-live="polite"
      className="fixed top-0 inset-x-0 z-50 flex items-center justify-center gap-2 bg-amber-600 dark:bg-amber-700 text-white text-xs font-medium py-1.5 px-4 shadow-md transition-all select-none"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{t("errors.CLIENT_OFFLINE")}</span>
    </aside>
  );
}

function ServerWakeupGate() {
  const isOnline = useOnlineStatus();
  const isServerUnreachable = authStore((state) => state.isServerUnreachable);
  const setServerUnreachable = authStore((state) => state.setServerUnreachable);
  const hasSessionHint = (() => {
    try {
      return localStorage.getItem("samvox_has_session") === "1";
    } catch {
      return false;
    }
  })();

  const shouldPoll = isOnline && isServerUnreachable;
  const { isWaking, isReady, isError, elapsedSeconds, retry } = useServerHealth({
    enabled: shouldPoll,
  });

  useEffect(() => {
    if (shouldPoll && isReady) {
      setServerUnreachable(false);
    }
  }, [shouldPoll, isReady, setServerUnreachable]);

  if (!shouldPoll || (!isWaking && !isError)) return null;

  return (
    <ServerWakeupScreen
      isAuthenticated={hasSessionHint}
      elapsedSeconds={elapsedSeconds}
      isError={isError}
      onRetry={retry}
    />
  );
}

export function App() {
  return (
    <QueryProvider>
      <ThemeProvider>
        <ToastProvider>
          <SocketProvider>
            <AmbientOfflineBanner />
            <ServerWakeupGate />
            <AppRouter />
          </SocketProvider>
        </ToastProvider>
      </ThemeProvider>
    </QueryProvider>
  );
}

export default App;