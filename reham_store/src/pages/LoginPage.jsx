import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  BookOpen,
  ShieldCheck,
  Zap,
  Globe
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useToast } from '../contexts/ToastContext';
import { STORE_CONFIG } from '../config/storeConfig';

export const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { login } = useAuth();
  const { isRtl, language, toggleLanguage, t } = useLanguage();
  const { addToast } = useToast();

  const [formData, setFormData] = useState({
    emailOrPhone: '',
    password: '',
    rememberMe: true
  });

  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const [loginSuccess, setLoginSuccess] = useState(false);

  // Target destination after login
  const redirectTarget = searchParams.get('redirect') || location.state?.from?.pathname || '/';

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
    }
  };

  const validate = () => {
    const newErrors = {};
    const identifier = formData.emailOrPhone.trim();

    if (!identifier) {
      newErrors.emailOrPhone = t.errRequired;
    } else if (identifier.includes('@')) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(identifier)) {
        newErrors.emailOrPhone = t.errInvalidEmail;
      }
    } else {
      // Validate phone number
      const cleanPhone = identifier.replace(/[\s-+]/g, '');
      if (cleanPhone.length < 10) {
        newErrors.emailOrPhone = t.errInvalidPhone;
      }
    }

    if (!formData.password) {
      newErrors.password = t.errRequired;
    } else if (formData.password.length < 6) {
      newErrors.password = t.errShortPassword;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsLoading(true);
    setServerError('');

    try {
      const res = await login({
        emailOrPhone: formData.emailOrPhone,
        password: formData.password,
        rememberMe: formData.rememberMe
      });

      if (res.success) {
        setLoginSuccess(true);
        addToast(t.successLogin, 'success');
        setTimeout(() => {
          navigate(redirectTarget, { replace: true });
        }, 800);
      } else {
        setServerError(res.message || t.errInvalidCredentials);
        addToast(res.message || t.errInvalidCredentials, 'error');
      }
    } catch (err) {
      setServerError(isRtl ? 'حدث خطأ غير متوقع أثناء تسجيل الدخول' : 'An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  // Quick Demo Account Autofill for testing
  const handleQuickDemoFill = () => {
    setFormData({
      emailOrPhone: 'user@example.com',
      password: 'Password123',
      rememberMe: true
    });
    setErrors({});
    setServerError('');
    addToast(isRtl ? 'تم ملء الحساب التجريبي بنجاح' : 'Demo account credentials loaded', 'info');
  };

  const BackArrow = isRtl ? ArrowRight : ArrowLeft;

  return (
    <div
      className="min-h-[calc(100vh-80px)] bg-gradient-to-br from-slate-50 via-purple-50/30 to-pink-50/20 py-8 sm:py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center"
      dir={isRtl ? 'rtl' : 'ltr'}
    >
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 bg-white rounded-3xl shadow-xl shadow-purple-950/5 border border-slate-200/80 overflow-hidden">
        
        {/* Left / Brand Promotional Sidebar (on desktop) */}
        <div className="hidden lg:flex lg:col-span-5 bg-gradient-to-br from-[#17063d] via-[#2d126b] to-[#42169c] p-8 flex-col justify-between text-white relative overflow-hidden">
          {/* Decorative glowing gradient orbs */}
          <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-[#e4007f]/30 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-20 -left-20 w-56 h-56 rounded-full bg-[#834eec]/30 blur-3xl pointer-events-none" />

          {/* Top Brand Link */}
          <div className="relative z-10">
            <Link to="/" className="inline-flex items-center justify-center bg-white px-3.5 py-2 rounded-2xl shadow-md hover:shadow-lg transition-shadow group">
              <img
                src="/logo.jpg"
                alt={STORE_CONFIG.storeName}
                className="h-11 w-auto object-contain"
              />
            </Link>
            <p className="text-purple-200 text-xs mt-3 leading-relaxed">
              {STORE_CONFIG.slogan}
            </p>
          </div>

          {/* Middle Feature Highlights */}
          <div className="relative z-10 space-y-4 my-8">
            <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10">
              <ShieldCheck className="w-5 h-5 text-[#f472b6] shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-white">تسوق آمن وتأكيد فوري</h4>
                <p className="text-[11px] text-purple-200 mt-0.5">
                  حسابك محمي وتأكيد الطلبات سريع عبر واتساب ودفع إنستاباي
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10">
              <Zap className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-white">حفظ السلة والمفضلة</h4>
                <p className="text-[11px] text-purple-200 mt-0.5">
                  تصفح واحتفظ بمختاراتك عبر أي جهاز بكل سهولة
                </p>
              </div>
            </div>
          </div>

          {/* Bottom Copyright */}
          <div className="relative z-10 text-[11px] text-purple-300/80">
            © {new Date().getFullYear()} {STORE_CONFIG.storeName} - جميع الحقوق محفوظة
          </div>
        </div>

        {/* Right / Main Form Column */}
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between">
          <div>
            {/* Top Navigation & Language Switcher Header */}
            <div className="flex items-center justify-between pb-6 mb-6 border-b border-slate-100">
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-blue-900 transition-colors"
              >
                <BackArrow className="w-4 h-4" />
                <span>{t.backToStore}</span>
              </Link>

              {/* Language Switcher Pill */}
              <button
                type="button"
                onClick={toggleLanguage}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-purple-50 text-[#2d126b] hover:bg-purple-100 border border-purple-200/60 transition-colors"
                title="تغيير لغة العرض / Change Language"
              >
                <Globe className="w-3.5 h-3.5 text-[#e4007f]" />
                <span>{t.langToggle}</span>
              </button>
            </div>

            {/* Mobile Brand Logo */}
            <div className="lg:hidden flex items-center justify-center mb-6">
              <Link to="/">
                <img
                  src="/logo.jpg"
                  alt={STORE_CONFIG.storeName}
                  className="h-11 w-auto object-contain"
                />
              </Link>
            </div>

            {/* Title & Subtitle */}
            <div className="mb-6">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pink-50 border border-pink-200 text-[#e4007f] text-[11px] font-black mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                <span>مكتبة وأدوات ريهام</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                {t.welcomeBack}
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                {t.welcomeBackSub}
              </p>
            </div>

            {/* Server Error Banner */}
            {serverError && (
              <div className="mb-5 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2.5 animate-shake">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{serverError}</span>
              </div>
            )}

            {/* Success Banner */}
            {loginSuccess && (
              <div className="mb-5 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2.5 animate-fade-in">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{t.successLogin}</span>
              </div>
            )}

            {/* Login Form */}
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {/* Field 1: Email or Phone */}
              <div>
                <label
                  htmlFor="emailOrPhone"
                  className="block text-xs font-bold text-slate-700 mb-1.5"
                >
                  {t.emailOrPhone}
                </label>
                <div className="relative">
                  <div
                    className={`absolute inset-y-0 ${
                      isRtl ? 'right-0 pr-3.5' : 'left-0 pl-3.5'
                    } flex items-center pointer-events-none text-slate-400`}
                  >
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    id="emailOrPhone"
                    name="emailOrPhone"
                    type="text"
                    autoComplete="username"
                    value={formData.emailOrPhone}
                    onChange={handleChange}
                    placeholder={t.emailOrPhonePlaceholder}
                    className={`w-full ${
                      isRtl ? 'pr-10 pl-4' : 'pl-10 pr-4'
                    } py-2.5 sm:py-3 rounded-2xl border text-xs sm:text-sm text-slate-900 bg-slate-50/60 focus:bg-white focus:outline-none transition-all ${
                      errors.emailOrPhone
                        ? 'border-rose-300 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20'
                        : 'border-slate-200 focus:border-[#2d126b] focus:ring-2 focus:ring-[#2d126b]/15'
                    }`}
                  />
                </div>
                {errors.emailOrPhone && (
                  <p className="text-[11px] text-rose-600 font-semibold mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    <span>{errors.emailOrPhone}</span>
                  </p>
                )}
              </div>

              {/* Field 2: Password */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="password"
                    className="block text-xs font-bold text-slate-700"
                  >
                    {t.password}
                  </label>
                  <Link
                    to="/forgot-password"
                    className="text-[11px] font-bold text-[#e4007f] hover:text-[#cc0072] hover:underline"
                  >
                    {t.forgotPassword}
                  </Link>
                </div>
                <div className="relative">
                  <div
                    className={`absolute inset-y-0 ${
                      isRtl ? 'right-0 pr-3.5' : 'left-0 pl-3.5'
                    } flex items-center pointer-events-none text-slate-400`}
                  >
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder={t.passwordPlaceholder}
                    className={`w-full ${
                      isRtl ? 'pr-10 pl-11' : 'pl-10 pr-11'
                    } py-2.5 sm:py-3 rounded-2xl border text-xs sm:text-sm text-slate-900 bg-slate-50/60 focus:bg-white focus:outline-none transition-all ${
                      errors.password
                        ? 'border-rose-300 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20'
                        : 'border-slate-200 focus:border-[#2d126b] focus:ring-2 focus:ring-[#2d126b]/15'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className={`absolute inset-y-0 ${
                      isRtl ? 'left-0 pl-3.5' : 'right-0 pr-3.5'
                    } flex items-center text-slate-400 hover:text-slate-700 transition-colors`}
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

              {/* Field 3: Remember Me */}
              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    name="rememberMe"
                    checked={formData.rememberMe}
                    onChange={handleChange}
                    className="w-4 h-4 rounded-md text-[#2d126b] focus:ring-[#2d126b] border-slate-300"
                  />
                  <span className="text-xs font-medium text-slate-600">
                    {t.rememberMe}
                  </span>
                </label>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading || loginSuccess}
                className="w-full mt-2 py-3.5 px-6 rounded-2xl bg-[#2d126b] hover:bg-[#3f169f] text-white font-bold text-sm shadow-md shadow-indigo-900/20 hover:shadow-lg transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 active:scale-[0.99]"
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>{t.signingIn}</span>
                  </>
                ) : (
                  <span>{t.signInBtn}</span>
                )}
              </button>
            </form>

            {/* Quick Demo Login Option */}
            <div className="mt-4 pt-3 border-t border-slate-100 text-center">
              <button
                type="button"
                onClick={handleQuickDemoFill}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-[#2d126b] text-[11px] font-bold border border-purple-200/60 transition-colors"
              >
                <span>{t.demoLogin}</span>
              </button>
            </div>
          </div>

          {/* Navigation to Register */}
          <div className="pt-6 mt-6 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-600">
              {t.dontHaveAccount}{' '}
              <Link
                to={`/register${redirectTarget !== '/' ? `?redirect=${encodeURIComponent(redirectTarget)}` : ''}`}
                className="font-bold text-[#e4007f] hover:text-[#cc0072] hover:underline"
              >
                {t.createAccount}
              </Link>
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};

