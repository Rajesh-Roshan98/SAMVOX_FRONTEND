/**
 * Canonical React Router Hierarchy
 * Declares all client routes, layout bindings, and protection boundaries.
 * Preserves custom theme tokens and branded chunk loaders.
 */

import { lazy, Suspense, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { createBrowserRouter, Navigate, RouterProvider, useLocation, useNavigate, useRouteError } from "react-router-dom";
import { queryClient } from "@/app/providers/QueryProvider";
import { ROUTES } from "@/constants/routes";
import { logger } from "@/utils/logger";
import { authStore } from "@/features/auth/store/authStore";
import samvoxLoaderSvg from "@/assets/animations/samvox-loader.svg";

// ==========================================
// 1. Common UI Fallbacks
// ==========================================
import { ErrorState } from "@/components/common/ErrorState";
import { Button } from "@/components/common/Button";

// ==========================================
// 2. Layout Shells
// ==========================================
import LandingLayout from "@/app/layouts/LandingLayout";
import AuthLayout from "@/app/layouts/AuthLayout";
import ChatLayout from "@/app/layouts/ChatLayout";
import MainLayout from "@/app/layouts/MainLayout";

// ==========================================
// 3. Navigation Guards
// ==========================================
import PublicRoute from "./PublicRoute";
import ProtectedRoute from "./ProtectedRoute";

// ==========================================
// 4. Lazy-Loaded Pages
// ==========================================
const LandingPage = lazy(() => import("@/pages/LandingPage"));
const FeaturesPage = lazy(() => import("@/pages/FeaturesPage"));
const SecurityPage = lazy(() => import("@/pages/SecurityPage"));
const HelpCenterPage = lazy(() => import("@/pages/HelpCenterPage"));
const HelpArticlePage = lazy(() => import("@/pages/HelpArticlePage"));
const PrivacyPolicyPage = lazy(() => import("@/pages/PrivacyPolicyPage"));
const TermsOfServicePage = lazy(() => import("@/pages/TermsOfServicePage"));
const ContactPage = lazy(() => import("@/pages/ContactPage"));
const LoginPage = lazy(() => import("@/pages/LoginPage"));
const RegisterPage = lazy(() => import("@/pages/RegisterPage"));
const VerifyEmailPage = lazy(() => import("@/pages/VerifyEmailPage"));
const ForgotPasswordPage = lazy(() => import("@/pages/ForgotPasswordPage"));
const ChangePasswordPage = lazy(() => import("@/pages/ChangePasswordPage"));
const ChatPage = lazy(() => import("@/pages/ChatPage"));
const JoinGroupPage = lazy(() => import("@/pages/JoinGroupPage"));
const ProfilePage = lazy(() => import("@/pages/ProfilePage"));
const SettingsPage = lazy(() => import("@/pages/SettingsPage"));
const NotFoundPage = lazy(() => import("@/pages/NotFoundPage"));
const UnauthorizedPage = lazy(() => import("@/pages/UnauthorizedPage"));

/**
 * RouteLoadingFallback
 * Lightweight theme-aware loading indicator using semantic design tokens.
 */
function getHasSessionHint() {
  try {
    return localStorage.getItem("samvox_has_session") === "1";
  } catch {
    return false;
  }
}

function HomeGate({ children }) {
  const isAuthenticated = authStore((state) => state.isAuthenticated);
  const isInitializing = authStore((state) => state.isInitializing);
  const hasSessionHint = getHasSessionHint();

  if (isInitializing && hasSessionHint) {
    return (
      <div
        className="flex h-dvh w-full items-center justify-center bg-[var(--bg-canvas)]"
        role="status"
        aria-label="Syncing your messages"
      >
        <div className="flex flex-col items-center gap-3">
          <img src={samvoxLoaderSvg} alt="" className="h-12 w-12" aria-hidden="true" />
          <span className="text-sm font-medium text-[var(--text-secondary)]">
            Syncing your messages...
          </span>
        </div>
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to={ROUTES.CHAT.BASE} replace />;
  }

  return children;
}

function RouteLoadingFallback() {
  return (
    <div
      className="min-h-[50vh] flex flex-col items-center justify-center p-8 gap-3"
      role="status"
      aria-label="Loading page"
    >
      <img src={samvoxLoaderSvg} alt="" className="h-10 w-10" aria-hidden="true" />
      <span className="text-xs text-[var(--text-muted)] font-mono">Loading...</span>
    </div>
  );
}

function withSuspense(Component) {
  return (
    <Suspense fallback={<RouteLoadingFallback />}>
      <Component />
    </Suspense>
  );
}

function RootErrorFallback() {
  const { t } = useTranslation();
  const error = useRouteError();
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthenticated = authStore((state) => state.isAuthenticated);

  useEffect(() => {
    if (error) {
      logger.error("AppRouter", "Route boundary caught unhandled error", error);
    }
  }, [error]);

  const handleInAppRetry = () => {
    queryClient.resetQueries();
    navigate(`${location.pathname}${location.search}`, { replace: true });
  };

  return (
    <div className="min-h-dvh flex flex-col items-center justify-center p-6 bg-[var(--bg-app)]">
      <div className="max-w-md w-full">
        <ErrorState
          error={error?._isParsedApiError ? error : null}
          onRetry={handleInAppRetry}
          retryLabel={t("common.reloadPage")}
        />
        <div className="mt-4 flex justify-center">
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              navigate(isAuthenticated ? ROUTES.CHAT.BASE : ROUTES.LANDING, {
                replace: true,
              })
            }
          >
            {isAuthenticated ? t("common.backToChats") : t("common.returnToHome")}
          </Button>
        </div>
      </div>
    </div>
  );
}

const router = createBrowserRouter([
  // ----------------------------------------------------
  // 1. PUBLIC STOREFRONT (Accessible to all visitors)
  // ----------------------------------------------------
  {
    element: <LandingLayout />,
    errorElement: <RootErrorFallback />,
    children: [
      {
        path: ROUTES.LANDING,
        element: <HomeGate>{withSuspense(LandingPage)}</HomeGate>,
      },
      {
        path: ROUTES.FEATURES,
        element: withSuspense(FeaturesPage),
      },
      {
        path: ROUTES.SECURITY,
        element: withSuspense(SecurityPage),
      },
      {
        path: ROUTES.HELP,
        element: withSuspense(HelpCenterPage),
      },
      {
        path: ROUTES.HELP_ARTICLE,
        element: withSuspense(HelpArticlePage),
      },
      {
        path: ROUTES.PRIVACY,
        element: withSuspense(PrivacyPolicyPage),
      },
      {
        path: ROUTES.TERMS,
        element: withSuspense(TermsOfServicePage),
      },
      {
        path: ROUTES.CONTACT,
        element: withSuspense(ContactPage),
      },
    ],
  },

  // ----------------------------------------------------
  // 2. AUTHENTICATION FLOW (Restricted from logged-in members)
  // ----------------------------------------------------
  {
    element: <PublicRoute />,
    errorElement: <RootErrorFallback />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          {
            path: ROUTES.AUTH.LOGIN,
            element: withSuspense(LoginPage),
          },
          {
            path: ROUTES.AUTH.REGISTER,
            element: withSuspense(RegisterPage),
          },
          {
            path: ROUTES.AUTH.VERIFY_EMAIL,
            element: withSuspense(VerifyEmailPage),
          },
        ],
      },
    ],
  },

  // ----------------------------------------------------
  // 2B. ACCOUNT RECOVERY (Accessible whether logged in or out)
  // ----------------------------------------------------
  {
    element: <AuthLayout />,
    errorElement: <RootErrorFallback />,
    children: [
      {
        path: ROUTES.AUTH.FORGOT_PASSWORD,
        element: withSuspense(ForgotPasswordPage),
      },
      {
        path: "/reset-password",
        element: <Navigate to={ROUTES.AUTH.FORGOT_PASSWORD} replace />,
      },
    ],
  },

  // ----------------------------------------------------
  // 3. PROTECTED APP ROUTES (Requires valid session)
  // ----------------------------------------------------
  {
    element: <ProtectedRoute />,
    errorElement: <RootErrorFallback />,
    children: [
      // 3A. Fullscreen Real-Time Chat App
      {
        element: <ChatLayout />,
        children: [
          {
            path: ROUTES.CHAT.BASE,
            element: withSuspense(ChatPage),
          },
          {
            path: ROUTES.CHAT.ROOM,
            element: withSuspense(ChatPage),
          },
        ],
      },
      // 3B. Scrollable Account & Management Shell
      {
        element: <MainLayout />,
        children: [
          {
            path: ROUTES.PROFILE.BASE,
            element: withSuspense(ProfilePage),
          },
          {
            path: ROUTES.SETTINGS.BASE,
            element: withSuspense(SettingsPage),
          },
          {
            path: ROUTES.SETTINGS.TAB,
            element: withSuspense(SettingsPage),
          },
          {
            path: ROUTES.AUTH.CHANGE_PASSWORD,
            element: withSuspense(ChangePasswordPage),
          },
          {
            path: ROUTES.CHAT.JOIN_GROUP,
            element: withSuspense(JoinGroupPage),
          },
        ],
      },
    ],
  },

  // ----------------------------------------------------
  // 4. STATUS & FALLBACK ERROR ROUTES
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

export function AppRouter() {
  return <RouterProvider router={router} />;
}

export default AppRouter;