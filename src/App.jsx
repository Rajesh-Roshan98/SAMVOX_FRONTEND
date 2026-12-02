import { QueryProvider } from "@/app/providers/QueryProvider";
import { useTranslation } from "react-i18next";
import { ThemeProvider } from "@/app/providers/ThemeProvider";
import { ToastProvider } from "@/app/providers/ToastProvider";
import { SocketProvider } from "@/app/providers/SocketProvider";
import AppRouter from "@/app/router/AppRouter";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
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

export function App() {
  return (
    <QueryProvider>
      <ThemeProvider>
        <ToastProvider>
          <SocketProvider>
            <AmbientOfflineBanner />
            <AppRouter />
          </SocketProvider>
        </ToastProvider>
      </ThemeProvider>
    </QueryProvider>
  );
}

export default App;