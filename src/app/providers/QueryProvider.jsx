/**
 * TanStack React Query Root Configuration & Cache Host
 * Enforces production cache durations and blocks retries on 4xx client errors.
 */

import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HTTP_STATUS } from "@/constants/apiConstants";
import { logger } from "@/utils/logger";

function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Data remains fresh for 2 minutes before triggering background updates
        staleTime: 1000 * 60 * 2,

        // Unused cache memory garbage collected after 10 minutes
        gcTime: 1000 * 60 * 10,

        // Disable aggressive refetching on window refocus to avoid server spikes
        refetchOnWindowFocus: false,
        refetchOnReconnect: "always",

        // Intelligent retry strategy: NEVER retry 4xx errors; retry 5xx/network drops twice
        retry: (failureCount, error) => {
          const status = error?.status || error?.response?.status;

          // Never retry non-recoverable client errors
          if (
            status === HTTP_STATUS.UNAUTHORIZED ||
            status === HTTP_STATUS.FORBIDDEN ||
            status === HTTP_STATUS.NOT_FOUND ||
            status === HTTP_STATUS.CONFLICT ||
            status === HTTP_STATUS.UNPROCESSABLE_ENTITY
          ) {
            return false;
          }

          return failureCount < 2;
        },
        retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 10000),
      },
      mutations: {
        retry: false,
        onError: (error) => {
          logger.error("MutationError", "Centralized mutation catch triggered:", error?.message);
        },
      },
    },
  });
}

export function QueryProvider({ children }) {
  // Instantiate QueryClient once per component tree lifecycle
  const [queryClient] = useState(() => createQueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}