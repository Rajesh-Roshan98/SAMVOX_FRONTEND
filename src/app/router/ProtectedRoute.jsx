import { Navigate, Outlet, useLocation } from 'react-router-dom';
import useAuthStore from '../../features/auth/store/authStore';
import { ROUTES } from '../../constants/routes';

/**
 * ProtectedRoute Component
 * Guards private application routes (/chat, /profile, /settings).
 * 
 * Behavior:
 * 1. Shows a loading spinner while session validation is in-flight.
 * 2. Redirects unauthenticated visitors to /login, saving their intended destination in location state.
 * 3. Renders child routes via <Outlet /> if authentication is confirmed.
 */
function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuthStore();
  const location = useLocation();

  // 1. Session verification in-flight
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-app)] text-[var(--text-secondary)]">
        <div className="flex flex-col items-center gap-3">
          <div
            className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--brand-primary)] border-t-transparent"
            role="status"
            aria-label="Loading application session"
          />
          <p className="text-sm font-medium">Entering SAMVOX...</p>
        </div>
      </div>
    );
  }

  // 2. Unauthenticated: Redirect to login with return memory
  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} state={{ from: location }} replace />;
  }

  // 3. Authenticated: Render protected child routes
  return <Outlet />;
}

// ================= EXPORTS =================
export default ProtectedRoute;
