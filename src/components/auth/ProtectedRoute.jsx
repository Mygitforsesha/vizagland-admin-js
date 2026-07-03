import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import LoadingSpinner from '../ui/LoadingSpinner';
import { useAuth } from '../../context/AuthContext';
import {
  handleUnauthorizedAccess,
  isLogoutInProgress,
} from '../../services/authService';

export default function ProtectedRoute() {
  const { isInitializing, isAuthorized } = useAuth();

  useEffect(() => {
    if (!isInitializing && !isAuthorized && !isLogoutInProgress()) {
      handleUnauthorizedAccess();
    }
  }, [isInitializing, isAuthorized]);

  if (isLogoutInProgress()) {
    return null;
  }

  if (isInitializing) {
    return <LoadingSpinner label="Checking authentication..." />;
  }

  if (!isAuthorized) {
    return null;
  }

  return <Outlet />;
}
