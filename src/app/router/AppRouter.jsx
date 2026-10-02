import { lazy, Suspense } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';

// ==========================================
// 1. Layout Shells
// ==========================================
import LandingLayout from '../layouts/LandingLayout';
import AuthLayout from '../layouts/AuthLayout';
import ChatLayout from '../layouts/ChatLayout';

// ==========================================
// 2. Navigation Guards
// ==========================================
import PublicRoute from './PublicRoute';
import ProtectedRoute from './ProtectedRoute';

// ==========================================
// 3. Lazy-Loaded Pages (Method A: React.lazy + Suspense)
// ==========================================
const LandingPage = lazy(() => import('../../pages/LandingPage'));
const LoginPage = lazy(() => import('../../pages/LoginPage'));
const RegisterPage = lazy(() => import('../../pages/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('../../pages/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('../../pages/ResetPasswordPage'));
const ChatPage = lazy(() => import('../../pages/ChatPage'));
const ProfilePage = lazy(() => import('../../pages/ProfilePage'));
const SettingsPage = lazy(() => import('../../pages/SettingsPage'));
const NotFoundPage = lazy(() => import('../../pages/NotFoundPage'));
const UnauthorizedPage = lazy(() => import('../../pages/UnauthorizedPage'));

/**
 * RouteLoadingFallback
 * Lightweight theme-aware loading indicator for lazy-loaded route chunks.
 */
function RouteLoadingFallback() {
  return (
    <div
      className="min-h-[50vh] flex flex-col items-center justify-center p-8 gap-3"
      role="status"
      aria-label="Loading page"
    >
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--brand-primary)] border-t-transparent" />
      <span className="text-xs text-[var(--text-muted)] font-mono">Loading...</span>
    </div>
  );
}

/**
 * Helper to wrap dynamic route components in Suspense
 * @param {React.LazyExoticComponent<React.ComponentType>} Component
 */
function withSuspense(Component) {
  return (
    <Suspense fallback={<RouteLoadingFallback />}>
      <Component />
    </Suspense>
  );
}

/**
 * SAMVOX Core Application Router
 * Configures route tree, guards, layouts, and error boundaries with Method A lazy loading.
 */
const router = createBrowserRouter([
  // ----------------------------------------------------
  // PUBLIC STOREFRONT (Accessible to all visitors)
  // ----------------------------------------------------
  {
    element: <PublicRoute restricted={false} />,
    children: [
      {
        element: <LandingLayout />,
        children: [
          {
            path: ROUTES.LANDING,
            element: withSuspense(LandingPage),
          },
        ],
      },
    ],
  },

  // ----------------------------------------------------
  // AUTHENTICATION FLOW (Restricted from authenticated users)
  // ----------------------------------------------------
  {
    element: <PublicRoute restricted={true} />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          {
            path: ROUTES.LOGIN,
            element: withSuspense(LoginPage),
          },
          {
            path: ROUTES.REGISTER,
            element: withSuspense(RegisterPage),
          },
          {
            path: ROUTES.FORGOT_PASSWORD,
            element: withSuspense(ForgotPasswordPage),
          },
          {
            path: ROUTES.RESET_PASSWORD,
            element: withSuspense(ResetPasswordPage),
          },
        ],
      },
    ],
  },

  // ----------------------------------------------------
  // PROTECTED WORKSPACE (Requires verified authentication)
  // ----------------------------------------------------
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <ChatLayout />,
        children: [
          {
            path: ROUTES.CHAT,
            element: withSuspense(ChatPage),
          },
          {
            // Sub-route for active conversation rooms (e.g. /chat/:chatId)
            path: ROUTES.CHAT_ROOM,
            element: withSuspense(ChatPage),
          },
          {
            path: ROUTES.PROFILE,
            element: withSuspense(ProfilePage),
          },
          {
            path: ROUTES.SETTINGS,
            element: withSuspense(SettingsPage),
          },
          {
            // Sub-route for specific settings tabs (e.g. /settings/:tab)
            path: ROUTES.SETTINGS_TAB,
            element: withSuspense(SettingsPage),
          },
        ],
      },
    ],
  },

  // ----------------------------------------------------
  // STATUS & FALLBACK ERROR ROUTES
  // ----------------------------------------------------
  {
    path: ROUTES.UNAUTHORIZED,
    element: withSuspense(UnauthorizedPage),
  },
  {
    path: ROUTES.NOT_FOUND,
    element: withSuspense(NotFoundPage),
  },
  {
    path: ROUTES.WILDCARD,
    element: withSuspense(NotFoundPage),
  },
]);

/**
 * AppRouter Component
 * Renders react-router-dom RouterProvider with the configured createBrowserRouter.
 */
function AppRouter() {
  return <RouterProvider router={router} />;
}

// ================= EXPORTS =================
export default AppRouter;
