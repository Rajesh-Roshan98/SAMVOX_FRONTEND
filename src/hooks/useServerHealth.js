import { useEffect, useState, useCallback, useRef } from "react";
import { apiClient } from "@/services/api/apiClient";
import { API_ENDPOINTS, SERVER_ROOT_URL } from "@/constants/apiConstants";
const POLL_INTERVAL_MS = 3000;
const REQUEST_TIMEOUT_MS = 5000;
const MAX_WAIT_MS = 75000;  // Show Retry button after 75s

export function useServerHealth({ enabled = true } = {}) {
  const [status, setStatus] = useState(enabled ? "waking" : "ready"); // "waking" | "ready" | "error"
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const startTimeRef = useRef(0);
  const retryCountRef = useRef(0);
  const [retryTrigger, setRetryTrigger] = useState(0);

  const checkHealth = useCallback(async () => {
    try {
      await apiClient.get(API_ENDPOINTS.HEALTH, {
        baseURL: SERVER_ROOT_URL, // Overrides /api/v1 so it hits GET /health
        timeout: REQUEST_TIMEOUT_MS,
        _skipAuthRefresh: true,
      });
      setStatus("ready");
      return true;
    } catch {
      return false;
    }
  }, []);

  const retry = useCallback(() => {
    startTimeRef.current = Date.now();
    retryCountRef.current += 1;
    setElapsedSeconds(0);
    setStatus("waking");
    setRetryTrigger((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (!enabled) return undefined;

    let cancelled = false;
    let pollTimeout = null;
    startTimeRef.current = Date.now();
    queueMicrotask(() => {
      if (!cancelled) {
        setElapsedSeconds(0);
        setStatus("waking");
      }
    });

    const elapsedTimer = setInterval(() => {
      if (!cancelled) {
        setElapsedSeconds(Math.floor((Date.now() - startTimeRef.current) / 1000));
      }
    }, 1000);

    const runLoop = async () => {
      const ok = await checkHealth();
      if (cancelled || ok) return;

      if (Date.now() - startTimeRef.current >= MAX_WAIT_MS) {
        setStatus("error");
        return;
      }

      pollTimeout = setTimeout(runLoop, POLL_INTERVAL_MS);
    };

    runLoop();

    return () => {
      cancelled = true;
      clearTimeout(pollTimeout);
      clearInterval(elapsedTimer);
    };
  }, [enabled, retryTrigger, checkHealth]);

  return {
    status,
    elapsedSeconds,
    isWaking: status === "waking",
    isReady: status === "ready",
    isError: status === "error",
    retry,
  };
}

export default useServerHealth;