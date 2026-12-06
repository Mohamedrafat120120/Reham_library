import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Package, 
  FolderTree, 
  ShoppingBag,
  Users,
  Tag,
  Star,
  Settings,
  ExternalLink, 
  RotateCcw,
  Sparkles,
  X,
  LogOut,
  User,
  ShieldCheck
} from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { ConfirmModal } from './ConfirmModal';

export function Sidebar({ isOpen, onClose }) {
  const { stats, resetToDefaults, addToast } = useAdmin();
  const { adminUser, adminLogout } = useAdminAuth();
  const navigate = useNavigate();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const navItems = [
    {
      to: '/admin/dashboard',
      label: 'لوحة التحكم',
      labelEn: 'Dashboard Overview',
      icon: LayoutDashboard,
      badge: null
    },
    {
      to: '/admin/products',
      label: 'إدارة المنتجات',
      labelEn: 'Products',
      icon: Package,
      badge: stats.lowStockProducts > 0 ? `${stats.lowStockProducts} منخفض` : null,
      badgeColor: 'bg-amber-100 text-amber-800'
    },
    {
      to: '/admin/categories',
      label: 'إدارة الأقسام',
      labelEn: 'Categories',
      icon: FolderTree,
      badge: '10 أقسام'
    },
    {
      to: '/admin/orders',
      label: 'إدارة الطلبات',
      labelEn: 'Orders',
      icon: ShoppingBag,
      badge: stats.pendingOrders > 0 ? `${stats.pendingOrders} معلق` : null,
      badgeColor: 'bg-rose-100 text-rose-700'
    },
    {
      to: '/admin/customers',
      label: 'إدارة العملاء',
      labelEn: 'Customers',
      icon: Users,
      badge: null
    },
    {
      to: '/admin/coupons',
      label: 'الكوبونات والعروض',
      labelEn: 'Coupons',
      icon: Tag,
      badge: null
    },
    {
      to: '/admin/reviews',
      label: 'إدارة التقييمات',
      labelEn: 'Reviews',
      icon: Star,
      badge: null
    },
    {
      to: '/admin/settings',
      label: 'إعدادات المتجر',
      labelEn: 'Settings',
      icon: Settings,
      badge: null
    }
  ];

  const handleConfirmLogout = () => {
    adminLogout();
    addToast('تم تسجيل الخروج بنجاح من لوحة الإدارة', 'info');
    navigate('/admin/login', { replace: true });
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/30 lg:hidden backdrop-blur-2xs transition-opacity"
        />
      )}

      {/* Sidebar Panel */}
      <aside 
        className={`fixed top-0 bottom-0 right-0 z-40 w-64 bg-white border-l border-gray-200 flex flex-col justify-between transition-transform duration-200 lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Top Branding Section */}
        <div>
          <div className="h-16 px-5 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src="/logo.jpg"
                alt="مكتبة ريهام"
                className="h-10 w-auto max-w-[96px] object-contain shrink-0"
              />
              <div className="min-w-0">
                <h1 className="text-sm font-bold text-gray-900 leading-tight truncate">مكتبة ريهام</h1>
                <p className="text-[11px] text-gray-500 truncate">لوحة الإدارة والمتابعة</p>
              </div>
            </div>

            <button 
              onClick={onClose}
              className="lg:hidden text-gray-400 hover:text-gray-600 p-1 rounded-md"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="p-3 space-y-1">
            <div className="px-3 py-2 text-xs font-semibold text-gray-400 tracking-wider">
              القائمة الرئيسية
            </div>
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => {
                    if (window.innerWidth < 1024) onClose();
                  }}
                  className={({ isActive }) =>
                    `flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-indigo-50 text-indigo-700 font-semibold'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                    }`
                  }
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-5 h-5 shrink-0" />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span
                      className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${
                        item.badgeColor || 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Footer / Admin Profile & Actions */}
        <div className="p-3 border-t border-gray-100 space-y-2">
          
          {/* Active Admin Profile Card */}
          {adminUser && (
            <div className="p-2.5 rounded-xl bg-gray-50/80 border border-gray-200/70">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-black text-xs shrink-0">
                  {adminUser.fullName ? adminUser.fullName.charAt(0) : 'A'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-gray-900 truncate">
                    {adminUser.fullName}
                  </p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    <span className="text-[10px] text-gray-500 truncate">
                      {adminUser.role === 'super_admin' ? 'مدير عام للنظام' : 'مشرف معتمد'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Reset Demo Data Button */}
          <button
            type="button"
            onClick={() => {
              if (window.confirm('هل أنت متأكد من رغبتك في استعادة البيانات الافتراضية؟')) {
                resetToDefaults();
              }
            }}
            className="w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium text-gray-500 hover:text-gray-800 hover:bg-gray-50 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5 text-gray-400" />
            <span>استعادة البيانات الافتراضية</span>
          </button>

          {/* Storefront Link */}
          <a
            href="http://localhost:5173"
            target="_blank"
            rel="noreferrer"
            className="w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-xs font-medium text-indigo-600 hover:bg-indigo-50 transition-colors"
          >
            <div className="flex items-center gap-2">
              <ExternalLink className="w-3.5 h-3.5" />
              <span>معاينة متجر العملاء</span>
            </div>
            <span className="text-[10px] text-indigo-400 font-mono">5173</span>
          </a>

          {/* Logout Button */}
          <button
            type="button"
            onClick={() => setShowLogoutConfirm(true)}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold text-rose-600 hover:bg-rose-50 transition-colors border border-rose-100"
          >
            <LogOut className="w-4 h-4 text-rose-500" />
            <span>تسجيل الخروج من الإدارة</span>
          </button>
        </div>
      </aside>

      {/* Logout Confirmation Modal */}
      <ConfirmModal
        isOpen={showLogoutConfirm}
        onClose={() => setShowLogoutConfirm(false)}
        onConfirm={handleConfirmLogout}
        title="تأكيد تسجيل الخروج"
        message="هل أنت متأكد من رغبتك في تسجيل الخروج من لوحة الإدارة؟ سيتطلب الدخول مجدداً التحقق من بيانات المسؤول."
        confirmText="تسجيل الخروج"
        cancelText="البقاء"
      />
    </>
  );
}
