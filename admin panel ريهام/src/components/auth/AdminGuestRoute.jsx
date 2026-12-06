import React from 'react';
import { Navigate, useSearchParams, useLocation } from 'react-router-dom';
import { useAdminAuth } from '../../context/AdminAuthContext';

export function AdminGuestRoute({ children }) {
  const { isAdminAuthenticated, isLoading } = useAdminAuth();
  const [searchParams] = useSearchParams();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4" dir="rtl">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-3 border-indigo-600/30 border-t-indigo-600 rounded-full animate-spin" />
          <p className="text-sm font-semibold text-gray-600">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  if (isAdminAuthenticated) {
    const redirectParam = searchParams.get('redirect');
    const fromPath = location.state?.from?.pathname;
    const target = redirectParam || fromPath || '/admin/dashboard';
    return <Navigate to={target} replace />;
  }

  return children;
}
