import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  ExternalLink,
  KeyRound,
  X,
  Sparkles,
  Info
} from 'lucide-react';
import { useAdminAuth } from '../context/AdminAuthContext';
import { useAdmin } from '../context/AdminContext';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { adminLogin, requestAdminPasswordReset } = useAdminAuth();
  const { addToast } = useAdmin();

  // Form state
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: true
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const [isCustomerRejection, setIsCustomerRejection] = useState(false);
  const [loginSuccess, setLoginSuccess] = useState(false);

  // Forgot Password Modal State
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotMessage, setForgotMessage] = useState(null);

  const redirectTarget = searchParams.get('redirect') || location.state?.from?.pathname || '/admin/dashboard';

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
    if (serverError) {
      setServerError('');
      setIsCustomerRejection(false);
    }
  };

  const validate = () => {
    const newErrors = {};
    const emailVal = formData.email.trim();

    if (!emailVal) {
      newErrors.email = 'يرجى إدخال البريد الإلكتروني للمسؤول';
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(emailVal)) {
        newErrors.email = 'صيغة البريد الإلكتروني غير صحيحة';
      }
    }

    if (!formData.password) {
      newErrors.password = 'يرجى إدخال كلمة المرور';
    } else if (formData.password.length < 6) {
      newErrors.password = 'كلمة المرور يجب ألا تقل عن 6 أحرف';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsLoading(true);
    setServerError('');
    setIsCustomerRejection(false);

    try {
      const res = await adminLogin({
        email: formData.email,
        password: formData.password,
        rememberMe: formData.rememberMe
      });

      if (res.success) {
        setLoginSuccess(true);
        addToast('مرحباً بك! تم تسجيل الدخول إلى لوحة التحكم بنجاح', 'success');
        setTimeout(() => {
          navigate(redirectTarget, { replace: true });
        }, 750);
      } else {
        setServerError(res.message);
        if (res.isCustomerRejection) {
          setIsCustomerRejection(true);
        }
        addToast(res.message, 'error');
      }
    } catch {
      setServerError('حدث خطأ أثناء الاتصال بالنظام، يرجى إعادة المحاولة.');
    } finally {
      setIsLoading(false);
    }
  };

  // Demo helpers
  const handleLoadDemoAdmin = () => {
    setFormData({
      email: 'admin@rehamstore.com',
      password: 'AdminPassword2026!',
      rememberMe: true
    });
    setErrors({});
    setServerError('');
    setIsCustomerRejection(false);
    addToast('تم تحميل بيانات حساب المشرف (Admin)', 'info');
  };

  const handleTestCustomerRejection = () => {
    setFormData({
      email: 'user@example.com',
      password: 'Password123',
      rememberMe: true
    });
    setErrors({});
    setServerError('');
    setIsCustomerRejection(false);
    addToast('تم تحميل حساب عميل عادي لاختبار رفض الوصول الإداري', 'info');
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    if (!forgotEmail.trim()) return;

    setForgotLoading(true);
    setForgotMessage(null);
    try {
      const res = await requestAdminPasswordReset(forgotEmail);
      setForgotMessage({
        type: res.success ? 'success' : 'error',
        text: res.message
      });
      if (res.success) {
        addToast('تم إرسال التعليمات إلى البريد المسجل', 'success');
      }
    } catch {
      setForgotMessage({ type: 'error', text: 'تعذر إرسال طلب الاستعادة' });
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100/80 flex flex-col justify-center py-12 sm:px-6 lg:px-8" dir="rtl">
      
      {/* Brand Header */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="inline-flex items-center justify-center bg-white px-4 py-2.5 rounded-2xl shadow-sm border border-gray-200/80 mb-4">
          <img
            src="/logo.jpg"
            alt="مكتبة ريهام"
            className="h-12 sm:h-14 w-auto object-contain"
          />
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
          لوحة تحكم متجر ريهام
        </h2>
        <p className="mt-1 text-xs sm:text-sm text-gray-500 font-medium">
          بوابة الدخول الإدارية الآمنة • المشرفين فقط
        </p>
      </div>

      {/* Main Card */}
      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
        <div className="bg-white py-8 px-5 sm:px-10 shadow-sm border border-gray-200/90 rounded-2xl sm:rounded-3xl">
          
          {/* Server Error / Customer Rejection Alert */}
          {serverError && (
            <div
              className={`mb-5 p-4 rounded-xl text-xs sm:text-sm font-semibold flex items-start gap-3 border animate-in fade-in zoom-in-95 ${
                isCustomerRejection
                  ? 'bg-amber-50 text-amber-900 border-amber-300'
                  : 'bg-rose-50 text-rose-800 border-rose-200'
              }`}
            >
              <AlertCircle className={`w-5 h-5 shrink-0 ${isCustomerRejection ? 'text-amber-600' : 'text-rose-600'}`} />
              <div>
                <p className="font-bold">{isCustomerRejection ? 'تنبيه: حساب عميل غير مصرح له' : 'خطأ في المصادقة'}</p>
                <p className="mt-0.5 text-xs opacity-90">{serverError}</p>
                {isCustomerRejection && (
                  <p className="mt-2 text-[11px] text-amber-800 bg-white/70 p-2 rounded-lg border border-amber-200">
                    💡 حسابات العملاء لا تملك صلاحيات الوصول إلى لوحة الإدارة. يمكنك استخدام حساب المسؤول المعتمد أدناه.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Success Alert */}
          {loginSuccess && (
            <div className="mb-5 p-4 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs sm:text-sm font-bold flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>تم التحقق من الصلاحيات الإدارية بنجاح! جاري التوجيه...</span>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            
            {/* Field: Email */}
            <div>
              <label htmlFor="admin-email" className="block text-xs font-bold text-gray-700 mb-1.5">
                البريد الإلكتروني الإداري
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-gray-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  id="admin-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="admin@rehamstore.com"
                  className={`w-full pr-10 pl-4 py-2.5 rounded-xl border text-xs sm:text-sm text-gray-900 bg-gray-50/60 focus:bg-white focus:outline-none transition-all ${
                    errors.email
                      ? 'border-rose-300 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20'
                      : 'border-gray-200 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/15'
                  }`}
                />
              </div>
              {errors.email && (
                <p className="text-[11px] text-rose-600 font-semibold mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  <span>{errors.email}</span>
                </p>
              )}
            </div>

            {/* Field: Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="admin-password" className="block text-xs font-bold text-gray-700">
                  كلمة المرور
                </label>
                <button
                  type="button"
                  onClick={() => setShowForgotModal(true)}
                  className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 hover:underline"
                >
                  نسيت كلمة المرور؟
                </button>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-gray-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="admin-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••••••"
                  className={`w-full pr-10 pl-11 py-2.5 rounded-xl border text-xs sm:text-sm text-gray-900 bg-gray-50/60 focus:bg-white focus:outline-none transition-all ${
                    errors.password
                      ? 'border-rose-300 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20'
                      : 'border-gray-200 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/15'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400 hover:text-gray-600"
                  aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-[11px] text-rose-600 font-semibold mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  <span>{errors.password}</span>
                </p>
              )}
            </div>

            {/* Field: Remember Me */}
            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  name="rememberMe"
                  checked={formData.rememberMe}
                  onChange={handleChange}
                  className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-gray-300"
                />
                <span className="text-xs font-medium text-gray-600">
                  تذكر جلسة الإشراف على هذا المتصفح
                </span>
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading || loginSuccess}
              className="w-full mt-2 py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs sm:text-sm shadow-xs hover:shadow-md transition-all duration-150 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>جاري تسجيل الدخول...</span>
                </>
              ) : (
                <span>دخول لوحة التحكم</span>
              )}
            </button>
          </form>

          {/* Quick Demo Helper Section */}
          <div className="mt-6 pt-4 border-t border-gray-100 space-y-2">
            <div className="text-[11px] font-bold text-gray-400 text-center uppercase tracking-wider mb-2">
              اختبار سريع للصلاحيات (Demo Testing)
            </div>
            
            <button
              type="button"
              onClick={handleLoadDemoAdmin}
              className="w-full py-2 px-3 rounded-lg bg-indigo-50 hover:bg-indigo-100/80 text-indigo-700 text-xs font-bold border border-indigo-200/70 transition-colors flex items-center justify-between"
            >
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>⚡ تعبئة بيانات مدير النظام (Admin)</span>
              </span>
              <span className="text-[10px] text-indigo-500 font-mono">admin@rehamstore.com</span>
            </button>

            <button
              type="button"
              onClick={handleTestCustomerRejection}
              className="w-full py-2 px-3 rounded-lg bg-gray-50 hover:bg-rose-50 text-gray-700 hover:text-rose-700 text-xs font-bold border border-gray-200 hover:border-rose-200 transition-colors flex items-center justify-between"
              title="اختبار رفض دخول حسابات العملاء العاديين"
            >
              <span className="flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-gray-400" />
                <span>🧪 تجربة حساب عميل عادي (Customer Test)</span>
              </span>
              <span className="text-[10px] text-gray-400 font-mono">user@example.com</span>
            </button>
          </div>

          {/* Link to Restricted Admin Registration */}
          <div className="mt-6 pt-4 border-t border-gray-100 text-center">
            <p className="text-xs text-gray-500">
              مشرف جديد ولديك رمز دعوة؟{' '}
              <Link
                to={`/admin/register${redirectTarget !== '/admin/dashboard' ? `?redirect=${encodeURIComponent(redirectTarget)}` : ''}`}
                className="font-bold text-indigo-600 hover:text-indigo-800 hover:underline"
              >
                تسجيل مسؤول جديد (بدعوة خاصة)
              </Link>
            </p>
          </div>

        </div>

        {/* Back to Customer Storefront Link */}
        <div className="mt-6 text-center">
          <a
            href="http://localhost:5173"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-indigo-600 transition-colors"
          >
            <span>زيارة متجر العملاء (Storefront)</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-2xs animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-gray-200 text-right">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-indigo-600" />
                <span>استعادة كلمة مرور المسؤول</span>
              </h3>
              <button
                type="button"
                onClick={() => {
                  setShowForgotModal(false);
                  setForgotMessage(null);
                }}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-md"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-gray-500 mt-3 leading-relaxed">
              أدخل البريد الإلكتروني الإداري المرتبط بحسابك لإرسال رابط إعادة تعيين كلمة المرور بشكل آمن.
            </p>

            {forgotMessage && (
              <div
                className={`mt-3 p-3 rounded-lg text-xs font-semibold ${
                  forgotMessage.type === 'success'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-rose-50 text-rose-800 border border-rose-200'
                }`}
              >
                {forgotMessage.text}
              </div>
            )}

            <form onSubmit={handleForgotSubmit} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  البريد الإلكتروني
                </label>
                <input
                  type="email"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="admin@rehamstore.com"
                  className="w-full py-2 px-3 rounded-xl border border-gray-200 text-xs sm:text-sm text-gray-900 focus:border-indigo-600 focus:outline-none"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowForgotModal(false)}
                  className="px-3 py-2 rounded-lg text-xs font-medium text-gray-600 hover:bg-gray-100"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={forgotLoading}
                  className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 disabled:opacity-60"
                >
                  {forgotLoading ? 'جاري الإرسال...' : 'إرسال التعليمات'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
