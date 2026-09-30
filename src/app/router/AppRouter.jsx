import { createBrowserRouter } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';

// Layouts
import LandingLayout from '../layouts/LandingLayout';
import AuthLayout from '../layouts/AuthLayout';
import ChatLayout from '../layouts/ChatLayout';

// Route Guards
import PublicRoute from './PublicRoute';
import ProtectedRoute from './ProtectedRoute';

// Public & Auth Pages
import LandingPage from '../../pages/LandingPage';
import LoginPage from '../../pages/LoginPage';
import RegisterPage from '../../pages/RegisterPage';
import ForgotPasswordPage from '../../pages/ForgotPasswordPage';
import ResetPasswordPage from '../../pages/ResetPasswordPage';

// Protected Workspace Pages
import ChatPage from '../../pages/ChatPage';
import ProfilePage from '../../pages/ProfilePage';
import SettingsPage from '../../pages/SettingsPage';

// Fallback & Error Pages
import NotFoundPage from '../../pages/NotFoundPage';
import UnauthorizedPage from '../../pages/UnauthorizedPage';

export const router = createBrowserRouter([
  // Public Storefront (Open to all visitors)
  {
    element: <PublicRoute restricted={false} />,
    children: [
      {
        element: <LandingLayout />,
        children: [
          {
            path: ROUTES.LANDING,
            element: <LandingPage />,
          },
        ],
      },
    ],
  },

  // Authentication Routes (Restricted: Authenticated users redirected to /chat)
  {
    element: <PublicRoute restricted={true} />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          {
            path: ROUTES.LOGIN,
            element: <LoginPage />,
          },
          {
            path: ROUTES.REGISTER,
            element: <RegisterPage />,
          },
          {
            path: ROUTES.FORGOT_PASSWORD,
            element: <ForgotPasswordPage />,
          },
          {
            path: ROUTES.RESET_PASSWORD,
            element: <ResetPasswordPage />,
          },
        ],
      },
    ],
  },

  // Protected Application Routes (Protected: Unauthenticated redirected to /login)
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <ChatLayout />,
        children: [
          {
            path: ROUTES.CHAT,
            element: <ChatPage />,
          },
          {
            path: ROUTES.PROFILE,
            element: <ProfilePage />,
          },
          {
            path: ROUTES.SETTINGS,
            element: <SettingsPage />,
          },
        ],
      },
    ],
  },

  // System & Status Routes
  {
    path: ROUTES.UNAUTHORIZED,
    element: <UnauthorizedPage />,
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
]);

export default router;
