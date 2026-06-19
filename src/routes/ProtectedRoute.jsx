import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { SESSION_KEYS } from '../config/constants';

export function ProtectedRoute({ children }) {
  const token = useAuthStore((s) => s.token);
  const location = useLocation();

  if (!token) {
    const target = `${location.pathname}${location.search || ''}`;
    if (target && target !== '/') {
      sessionStorage.setItem(SESSION_KEYS.NEXT_PATH, target);
    }
    return <Navigate to="/login" state={{ from: target }} replace />;
  }

  return children;
}
