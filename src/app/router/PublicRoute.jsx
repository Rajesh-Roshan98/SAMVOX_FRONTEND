import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../../features/auth/store/authStore';
import { ROUTES } from '../../constants/routes';

export default function PublicRoute({ restricted = false }) {
  const { isAuthenticated } = useAuthStore();

  if (isAuthenticated && restricted) {
    return <Navigate to={ROUTES.CHAT} replace />;
  }

  return <Outlet />;
}
