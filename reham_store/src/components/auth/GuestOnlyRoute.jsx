import React from 'react';
import { Navigate, useLocation, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { LoadingSpinner } from '../common/LoadingSpinner';

export const GuestOnlyRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  if (isLoading) {
    return <LoadingSpinner text="جاري التحميل..." fullPage={true} />;
  }

  if (isAuthenticated) {
    const redirectParam = searchParams.get('redirect');
    const fromLocation = location.state?.from?.pathname;
    const target = redirectParam || fromLocation || '/';
    return <Navigate to={target} replace />;
  }

  return children;
};

