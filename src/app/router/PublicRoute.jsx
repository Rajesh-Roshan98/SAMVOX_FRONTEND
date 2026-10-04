/**
 * Public Authentication Reverse-Guard
 * Prevents active sessions from re-accessing login, registration, or password reset screens.
 */

import { Navigate, Outlet, useLocation } from "react-router-dom";
import { authStore } from "@/features/auth/store/authStore";
import { ROUTES } from "@/constants/routes";

export function PublicRoute() {
  const location = useLocation();
  const isAuthenticated = authStore((state) => state.isAuthenticated);
  const isInitializing = authStore((state) => state.isInitializing);

  // Await cold-boot silent token verification before deciding route access
  if (isInitializing) {
    return null;
  }

  // Redirect authenticated users back to their intended target or default chat base
  if (isAuthenticated) {
    const returnTarget = location.state?.from?.pathname || ROUTES.CHAT.BASE;
    return <Navigate to={returnTarget} replace />;
  }

  return <Outlet />;
}

export default PublicRoute;