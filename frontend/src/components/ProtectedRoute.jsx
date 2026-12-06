import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from './LoadingSpinner';

export function ProtectedAdminRoute({ children }) {
  const { admin, loading } = useAuth();
  const location = useLocation();
  if (loading) return <LoadingSpinner fullScreen />;
  if (!admin) return <Navigate to="/admin/login" state={{ from: location.pathname }} replace />;
  return children;
}
