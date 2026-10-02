import { Navigate, Outlet } from 'react-router-dom';
import useAuthStore from '../../features/auth/store/authStore';
import { ROUTES } from '../../constants/routes';

/**
 * PublicRoute Component
 * Manages access to public-facing and authentication routes.
 * 
 * @param {boolean} restricted - When true, prevents authenticated users from re-visiting
 * auth screens (/login, /register, etc.) and redirects them straight to the active workspace (/chat).
 */
function PublicRoute({ restricted = false }) {
  const { isAuthenticated } = useAuthStore();

  // If the user is already signed in and attempts to access an auth page,
  // redirect them directly to the conversation workspace.
  if (isAuthenticated && restricted) {
    return <Navigate to={ROUTES.CHAT} replace />;
  }

  // Otherwise, render public content
  return <Outlet />;
}

// ================= EXPORTS =================
export default PublicRoute;
