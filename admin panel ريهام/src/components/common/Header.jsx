import React from 'react';
import { Menu, ShieldCheck, User, LogOut } from 'lucide-react';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { useNavigate } from 'react-router-dom';

export function Header({ title, subtitle, onOpenSidebar, action }) {
  const { adminUser, adminLogout } = useAdminAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    if (window.confirm('هل أنت متأكد من رغبتك في تسجيل الخروج من لوحة الإدارة؟')) {
      adminLogout();
      navigate('/admin/login', { replace: true });
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-gray-200">
      <div className="px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left (RTL Start) Title & Mobile Toggle */}
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenSidebar}
            className="lg:hidden p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
            aria-label="فتح القائمة"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div>
            <h1 className="text-lg font-bold text-gray-900 tracking-tight leading-tight">
              {title}
            </h1>
            {subtitle && (
              <p className="text-xs text-gray-500 hidden sm:block">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        {/* Right (RTL End) Quick Action & Profile */}
        <div className="flex items-center gap-3">
          {action && <div>{action}</div>}

          {/* Active Admin Badge */}
          {adminUser && (
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-gray-50 border border-gray-200 text-xs font-medium text-gray-700">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
              <span className="text-gray-500">المسؤول:</span>
              <span className="font-bold text-gray-900">{adminUser.fullName}</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 font-semibold border border-indigo-200/50">
                {adminUser.role === 'super_admin' ? 'مدير عام' : 'مشرف'}
              </span>
            </div>
          )}

          {/* Quick Logout button on Header */}
          <button
            type="button"
            onClick={handleLogout}
            className="p-2 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
            title="تسجيل الخروج من لوحة التحكم"
            aria-label="تسجيل الخروج"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
