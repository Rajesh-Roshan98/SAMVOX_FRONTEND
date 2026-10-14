/**
 * Protected Route Gatekeeper
 * Intercepts private route navigation. Awaits cold-boot session hydration
 * and redirects unauthenticated visitors to /login preserving target location.
 */

import { Navigate, Outlet, useLocation } from "react-router-dom";
import { authStore } from "@/features/auth/store/authStore";
import { ROUTES } from "@/constants/routes";
import { ErrorState } from "@/components/common/ErrorState";

export function ProtectedRoute() {
  const location = useLocation();
  const isAuthenticated = authStore((state) => state.isAuthenticated);
  const isInitializing = authStore((state) => state.isInitializing);
  const isClientOffline = authStore((state) => state.isClientOffline);
  const isServerUnreachable = authStore((state) => state.isServerUnreachable);

  // Prevent flash-of-unauthenticated-redirect while silent refresh evaluates
  if (isInitializing) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-white dark:bg-neutral-950">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-neutral-300 border-t-neutral-900 dark:border-neutral-700 dark:border-t-white" />
          <span className="text-xs font-medium tracking-wide text-neutral-500 dark:text-neutral-400">
            Verifying session...
          </span>
        </div>
      </div>
    );
  }

  // Anchor user on current route if offline rather than prematurely evicting to /login
  if (isClientOffline && !isAuthenticated) {
    return (
      <div className="flex h-screen w-screen items-center justify-center p-6 bg-[var(--bg-app)]">
        <div className="max-w-md w-full">
          <ErrorState
            error={{
              status: 0,
              code: "CLIENT_OFFLINE",
            }}
            onRetry={() => window.location.reload()}
            retryLabel="Retry Connection"
          />
        </div>
      </div>
    );
  }

  // Anchor user on current route if server unreachable rather than prematurely evicting to /login
  if (isServerUnreachable && !isAuthenticated) {
    return (
      <div className="flex h-screen w-screen items-center justify-center p-6 bg-[var(--bg-app)]">
        <div className="max-w-md w-full">
          <ErrorState
            error={{
              status: 0,
              code: "SERVICE_UNREACHABLE",
            }}
            onRetry={() => window.location.reload()}
            retryLabel="Retry Connection"
          />
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.AUTH.LOGIN} state={{ from: location }} replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;