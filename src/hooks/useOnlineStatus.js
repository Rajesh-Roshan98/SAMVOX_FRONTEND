import { useState, useEffect } from "react";
import { authStore } from "@/features/auth/store/authStore";

/**
 * Enterprise Network Connectivity Hook
 * Subscribes to browser window 'online' and 'offline' lifecycle events.
 * Synchronizes connectivity with the canonical authStore.
 * @returns {boolean} isOnline
 */
export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== "undefined" && typeof navigator.onLine === "boolean"
      ? navigator.onLine
      : true
  );

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      authStore.getState().setClientOffline(false);
    };

    const handleOffline = () => {
      setIsOnline(false);
      authStore.getState().setClientOffline(true);
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  return isOnline;
}

export default useOnlineStatus;
