import React, { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { LoadingSpinner } from '../common/LoadingSpinner';

export const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();
  const { addToast } = useToast();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      addToast('يرجى تسجيل الدخول أولاً للوصول إلى هذه الصفحة', 'info');
    }
  }, [isLoading, isAuthenticated, addToast]);

  if (isLoading) {
    return <LoadingSpinner text="جاري التحقق من الحساب..." fullPage={true} />;
  }

  if (!isAuthenticated) {
    const redirectUrl = `${location.pathname}${location.search}`;
    return (
      <Navigate
        to={`/login?redirect=${encodeURIComponent(redirectUrl)}`}
        state={{ from: location }}
        replace
      />
    );
  }

  return children;
};

