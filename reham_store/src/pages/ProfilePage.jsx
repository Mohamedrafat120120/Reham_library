import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  ShoppingBag,
  Heart,
  Package,
  LogOut,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Calendar,
  Save,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { useWishlist } from '../contexts/WishlistContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useToast } from '../contexts/ToastContext';
import { Breadcrumbs } from '../components/common/Breadcrumbs';

export const ProfilePage = () => {
  const { user, updateProfile, changePassword, logout } = useAuth();
  const { totalItems } = useCart();
  const { totalWishlist } = useWishlist();
  const { isRtl, t } = useLanguage();
  const { addToast } = useToast();
  const navigate = useNavigate();

  // Active tab: 'info' | 'security'
  const [activeTab, setActiveTab] = useState('info');

  // Profile Edit State
  const [profileData, setProfileData] = useState({
    fullName: user?.fullName || '',
    phone: user?.phone || ''
  });
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
  const [profileErrors, setProfileErrors] = useState({});

  // Security / Password State
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordErrors, setPasswordErrors] = useState({});

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!profileData.fullName.trim()) {
      errs.fullName = t.errRequired;
    } else if (profileData.fullName.trim().length < 3) {
      errs.fullName = t.errNameLength;
    }

    if (!profileData.phone.trim()) {
      errs.phone = t.errRequired;
    }

    if (Object.keys(errs).length > 0) {
      setProfileErrors(errs);
      return;
    }

    setIsUpdatingProfile(true);
    setProfileErrors({});

    try {
      const res = await updateProfile({
        fullName: profileData.fullName,
        phone: profileData.phone
      });
      if (res.success) {
        addToast('تم تحديث بياناتك الشخصية بنجاح 🎉', 'success');
      } else {
        addToast(res.message || 'فشل تحديث البيانات', 'error');
      }
    } catch {
      addToast('حدث خطأ أثناء حفظ التعديلات', 'error');
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!passwordData.currentPassword) errs.currentPassword = t.errRequired;
    if (!passwordData.newPassword) {
      errs.newPassword = t.errRequired;
    } else if (passwordData.newPassword.length < 6) {
      errs.newPassword = t.errShortPassword;
    }

    if (!passwordData.confirmPassword) {
      errs.confirmPassword = t.errRequired;
    } else if (passwordData.confirmPassword !== passwordData.newPassword) {
      errs.confirmPassword = t.errPasswordMismatch;
    }

    if (Object.keys(errs).length > 0) {
      setPasswordErrors(errs);
      return;
    }

    setIsChangingPassword(true);
    setPasswordErrors({});

    try {
      const res = await changePassword(
        passwordData.currentPassword,
        passwordData.newPassword
      );
      if (res.success) {
        addToast('تم تغيير كلمة المرور بنجاح 🎉', 'success');
        setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      } else {
        addToast(res.message || 'كلمة المرور الحالية غير صحيحة', 'error');
      }
    } catch {
      addToast('حدث خطأ أثناء تغيير كلمة المرور', 'error');
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const formattedDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString(isRtl ? 'ar-EG' : 'en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    : '2026';

  return (
    <div className="min-h-screen bg-slate-50 py-8" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumbs items={[{ label: t.profile }]} />

        {/* Profile Header Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm mb-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-[#2d126b]/5 to-[#e4007f]/5 rounded-bl-full pointer-events-none" />

          <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6 relative z-10">
            <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-right">
              {/* User Avatar */}
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-gradient-to-tr from-[#2d126b] to-[#e4007f] p-1 shadow-lg shadow-purple-900/15">
                <div className="w-full h-full bg-white rounded-[20px] flex items-center justify-center text-[#2d126b] font-black text-2xl sm:text-3xl">
                  {user?.fullName ? user.fullName.charAt(0).toUpperCase() : 'U'}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-center sm:justify-start gap-2">
                  <h1 className="text-xl sm:text-2xl font-black text-slate-900">
                    {user?.fullName || 'مستخدم مكتبة ريهام'}
                  </h1>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-purple-50 text-[#2d126b] border border-purple-200/60">
                    عميل مميز
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs text-slate-500 mt-2">
                  <span className="flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    <span>{user?.email}</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    <span dir="ltr">{user?.phone}</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>عضو منذ {formattedDate}</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Logout Button */}
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-rose-50 text-rose-700 hover:bg-rose-100 font-bold text-xs transition-colors border border-rose-100"
            >
              <LogOut className="w-4 h-4" />
              <span>{t.logout}</span>
            </button>
          </div>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-3 gap-3 sm:gap-4 mt-6 pt-6 border-t border-slate-100 text-center">
            <Link
              to="/my-orders"
              className="p-3 sm:p-4 rounded-2xl bg-slate-50/80 hover:bg-purple-50/80 transition-colors border border-slate-100 group"
            >
              <Package className="w-5 h-5 mx-auto text-[#2d126b] mb-1 group-hover:scale-110 transition-transform" />
              <div className="text-base sm:text-xl font-black text-slate-900">طلباتي</div>
              <div className="text-[11px] text-slate-500">تتبع الطلبات</div>
            </Link>

            <Link
              to="/books?filter=wishlist"
              className="p-3 sm:p-4 rounded-2xl bg-slate-50/80 hover:bg-pink-50/80 transition-colors border border-slate-100 group"
            >
              <Heart className="w-5 h-5 mx-auto text-[#e4007f] mb-1 group-hover:scale-110 transition-transform" />
              <div className="text-base sm:text-xl font-black text-slate-900">{totalWishlist}</div>
              <div className="text-[11px] text-slate-500">في المفضلة</div>
            </Link>

            <Link
              to="/cart"
              className="p-3 sm:p-4 rounded-2xl bg-slate-50/80 hover:bg-purple-50/80 transition-colors border border-slate-100 group"
            >
              <ShoppingBag className="w-5 h-5 mx-auto text-[#2d126b] mb-1 group-hover:scale-110 transition-transform" />
              <div className="text-base sm:text-xl font-black text-slate-900">{totalItems}</div>
              <div className="text-[11px] text-slate-500">في السلة</div>
            </Link>
          </div>
        </div>

        {/* Settings & Tabs Container */}
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
          {/* Tabs Navigation */}
          <div className="flex border-b border-slate-100">
            <button
              type="button"
              onClick={() => setActiveTab('info')}
              className={`flex-1 py-4 px-6 text-xs sm:text-sm font-bold border-b-2 transition-all flex items-center justify-center gap-2 ${
                activeTab === 'info'
                  ? 'border-[#2d126b] text-[#2d126b] bg-purple-50/30'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <User className="w-4 h-4" />
              <span>البيانات الشخصية</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('security')}
              className={`flex-1 py-4 px-6 text-xs sm:text-sm font-bold border-b-2 transition-all flex items-center justify-center gap-2 ${
                activeTab === 'security'
                  ? 'border-[#2d126b] text-[#2d126b] bg-purple-50/30'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>الأمان وكلمة المرور</span>
            </button>
          </div>

          <div className="p-6 sm:p-8">
            {/* TAB 1: Edit Profile Form */}
            {activeTab === 'info' && (
              <form onSubmit={handleProfileSubmit} className="max-w-xl space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    {t.fullName}
                  </label>
                  <input
                    type="text"
                    value={profileData.fullName}
                    onChange={(e) =>
                      setProfileData((prev) => ({ ...prev, fullName: e.target.value }))
                    }
                    className="w-full py-2.5 px-4 rounded-2xl border border-slate-200 text-xs sm:text-sm text-slate-900 bg-slate-50/60 focus:bg-white focus:border-[#2d126b] focus:outline-none"
                  />
                  {profileErrors.fullName && (
                    <p className="text-[11px] text-rose-600 font-semibold mt-1">
                      {profileErrors.fullName}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    {t.email} (غير قابل للتعديل)
                  </label>
                  <input
                    type="email"
                    disabled
                    value={user?.email || ''}
                    className="w-full py-2.5 px-4 rounded-2xl border border-slate-200 text-xs sm:text-sm text-slate-500 bg-slate-100 cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    {t.phone}
                  </label>
                  <input
                    type="tel"
                    dir="ltr"
                    value={profileData.phone}
                    onChange={(e) =>
                      setProfileData((prev) => ({ ...prev, phone: e.target.value }))
                    }
                    className="w-full py-2.5 px-4 rounded-2xl border border-slate-200 text-xs sm:text-sm text-slate-900 bg-slate-50/60 focus:bg-white focus:border-[#2d126b] focus:outline-none text-right"
                  />
                  {profileErrors.phone && (
                    <p className="text-[11px] text-rose-600 font-semibold mt-1">
                      {profileErrors.phone}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isUpdatingProfile}
                  className="mt-3 py-3 px-6 rounded-2xl bg-[#2d126b] hover:bg-[#3f169f] text-white font-bold text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  <span>{isUpdatingProfile ? 'جاري الحفظ...' : 'حفظ التعديلات'}</span>
                </button>
              </form>
            )}

            {/* TAB 2: Change Password Form */}
            {activeTab === 'security' && (
              <form onSubmit={handlePasswordSubmit} className="max-w-xl space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    كلمة المرور الحالية
                  </label>
                  <div className="relative">
                    <input
                      type={showCurrent ? 'text' : 'password'}
                      value={passwordData.currentPassword}
                      onChange={(e) =>
                        setPasswordData((prev) => ({
                          ...prev,
                          currentPassword: e.target.value
                        }))
                      }
                      placeholder="••••••••"
                      className="w-full py-2.5 px-4 rounded-2xl border border-slate-200 text-xs sm:text-sm text-slate-900 bg-slate-50/60 focus:bg-white focus:border-[#2d126b] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrent(!showCurrent)}
                      className={`absolute inset-y-0 ${isRtl ? 'left-3' : 'right-3'} flex items-center text-slate-400`}
                    >
                      {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {passwordErrors.currentPassword && (
                    <p className="text-[11px] text-rose-600 font-semibold mt-1">
                      {passwordErrors.currentPassword}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    كلمة المرور الجديدة
                  </label>
                  <div className="relative">
                    <input
                      type={showNew ? 'text' : 'password'}
                      value={passwordData.newPassword}
                      onChange={(e) =>
                        setPasswordData((prev) => ({
                          ...prev,
                          newPassword: e.target.value
                        }))
                      }
                      placeholder="••••••••"
                      className="w-full py-2.5 px-4 rounded-2xl border border-slate-200 text-xs sm:text-sm text-slate-900 bg-slate-50/60 focus:bg-white focus:border-[#2d126b] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNew(!showNew)}
                      className={`absolute inset-y-0 ${isRtl ? 'left-3' : 'right-3'} flex items-center text-slate-400`}
                    >
                      {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {passwordErrors.newPassword && (
                    <p className="text-[11px] text-rose-600 font-semibold mt-1">
                      {passwordErrors.newPassword}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    تأكيد كلمة المرور الجديدة
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirm ? 'text' : 'password'}
                      value={passwordData.confirmPassword}
                      onChange={(e) =>
                        setPasswordData((prev) => ({
                          ...prev,
                          confirmPassword: e.target.value
                        }))
                      }
                      placeholder="••••••••"
                      className="w-full py-2.5 px-4 rounded-2xl border border-slate-200 text-xs sm:text-sm text-slate-900 bg-slate-50/60 focus:bg-white focus:border-[#2d126b] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm(!showConfirm)}
                      className={`absolute inset-y-0 ${isRtl ? 'left-3' : 'right-3'} flex items-center text-slate-400`}
                    >
                      {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {passwordErrors.confirmPassword && (
                    <p className="text-[11px] text-rose-600 font-semibold mt-1">
                      {passwordErrors.confirmPassword}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isChangingPassword}
                  className="mt-3 py-3 px-6 rounded-2xl bg-[#2d126b] hover:bg-[#3f169f] text-white font-bold text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2"
                >
                  <Lock className="w-4 h-4" />
                  <span>{isChangingPassword ? 'جاري التحديث...' : 'تحديث كلمة المرور'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

