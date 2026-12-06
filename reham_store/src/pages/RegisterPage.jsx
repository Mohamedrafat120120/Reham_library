import React, { useState, useMemo } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  User,
  Mail,
  Phone,
  Lock,
  Check,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
  Globe,
  Gift
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useToast } from '../contexts/ToastContext';
import { STORE_CONFIG } from '../config/storeConfig';

export const RegisterPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { register } = useAuth();
  const { isRtl, toggleLanguage, t } = useLanguage();
  const { addToast } = useToast();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    agreeTerms: true
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const [registerSuccess, setRegisterSuccess] = useState(false);

  const redirectTarget = searchParams.get('redirect') || '/';

  // Dynamic Password Strength Calculation
  const passwordStrength = useMemo(() => {
    const pwd = formData.password;
    if (!pwd) return { score: 0, label: '', color: 'bg-slate-200' };

    let score = 0;
    if (pwd.length >= 6) score += 1;
    if (pwd.length >= 8) score += 1;
    if (/[A-Z]/.test(pwd) || /[a-z]/.test(pwd)) score += 1;
    if (/[0-9]/.test(pwd)) score += 1;
    if (/[^A-Za-z0-9]/.test(pwd)) score += 1;

    if (score <= 2) {
      return { score: 1, label: t.weak, color: 'bg-rose-500', width: '33%' };
    } else if (score <= 4) {
      return { score: 2, label: t.medium, color: 'bg-amber-500', width: '66%' };
    } else {
      return { score: 3, label: t.strong, color: 'bg-emerald-500', width: '100%' };
    }
  }, [formData.password, t]);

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

    if (!formData.fullName.trim()) {
      newErrors.fullName = t.errRequired;
    } else if (formData.fullName.trim().length < 3) {
      newErrors.fullName = t.errNameLength;
    }

    if (!formData.email.trim()) {
      newErrors.email = t.errRequired;
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email.trim())) {
        newErrors.email = t.errInvalidEmail;
      }
    }

    if (!formData.phone.trim()) {
      newErrors.phone = t.errRequired;
    } else {
      const cleanPhone = formData.phone.replace(/[\s-+]/g, '');
      if (!/^01[0125][0-9]{8}$/.test(cleanPhone)) {
        newErrors.phone = t.errInvalidPhone;
      }
    }

    if (!formData.password) {
      newErrors.password = t.errRequired;
    } else if (formData.password.length < 6) {
      newErrors.password = t.errShortPassword;
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = t.errRequired;
    } else if (formData.confirmPassword !== formData.password) {
      newErrors.confirmPassword = t.errPasswordMismatch;
    }

    if (!formData.agreeTerms) {
      newErrors.agreeTerms = t.errAgreeTerms;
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
      const res = await register({
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        password: formData.password
      });

      if (res.success) {
        setRegisterSuccess(true);
        addToast(t.successRegister, 'success');
        setTimeout(() => {
          navigate(redirectTarget, { replace: true });
        }, 900);
      } else {
        setServerError(res.message || t.errUserExists);
        addToast(res.message || t.errUserExists, 'error');
      }
    } catch (err) {
      setServerError(isRtl ? 'حدث خطأ غير متوقع أثناء إنشاء الحساب' : 'An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const BackArrow = isRtl ? ArrowRight : ArrowLeft;

  return (
    <div
      className="min-h-[calc(100vh-80px)] bg-gradient-to-br from-slate-50 via-purple-50/30 to-pink-50/20 py-8 sm:py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center"
      dir={isRtl ? 'rtl' : 'ltr'}
    >
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 bg-white rounded-3xl shadow-xl shadow-purple-950/5 border border-slate-200/80 overflow-hidden">
        
        {/* Left / Brand Promotional Sidebar (Desktop) */}
        <div className="hidden lg:flex lg:col-span-5 bg-gradient-to-br from-[#17063d] via-[#2d126b] to-[#42169c] p-8 flex-col justify-between text-white relative overflow-hidden">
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
              <Gift className="w-5 h-5 text-pink-300 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-white">عروض وباقات خاصة</h4>
                <p className="text-[11px] text-purple-200 mt-0.5">
                  خصومات استثنائية لأعضاء مكتبة ريهام مع كل موسم دراسي
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10">
              <ShieldCheck className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-white">تتبع طلباتك وسجل المشتريات</h4>
                <p className="text-[11px] text-purple-200 mt-0.5">
                  تابع شحناتك وتعرف على حالة الفواتير لحظة بلحظة
                </p>
              </div>
            </div>
          </div>

          {/* Bottom Info */}
          <div className="relative z-10 text-[11px] text-purple-300/80">
            تسجيل سهل وسريع بدون أي تعقيد
          </div>
        </div>

        {/* Right / Main Register Form */}
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between">
          <div>
            {/* Top Navigation & Language Switcher */}
            <div className="flex items-center justify-between pb-6 mb-6 border-b border-slate-100">
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-blue-900 transition-colors"
              >
                <BackArrow className="w-4 h-4" />
                <span>{t.backToStore}</span>
              </Link>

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
                <span>عضوية جديدة</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                {t.createAccount}
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                {t.createAccountSub}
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
            {registerSuccess && (
              <div className="mb-5 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2.5 animate-fade-in">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{t.successRegister}</span>
              </div>
            )}

            {/* Register Form */}
            <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
              
              {/* Field 1: Full Name */}
              <div>
                <label
                  htmlFor="fullName"
                  className="block text-xs font-bold text-slate-700 mb-1"
                >
                  {t.fullName}
                </label>
                <div className="relative">
                  <div
                    className={`absolute inset-y-0 ${
                      isRtl ? 'right-0 pr-3.5' : 'left-0 pl-3.5'
                    } flex items-center pointer-events-none text-slate-400`}
                  >
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    value={formData.fullName}
                    onChange={handleChange}
                    placeholder={t.fullNamePlaceholder}
                    className={`w-full ${
                      isRtl ? 'pr-10 pl-4' : 'pl-10 pr-4'
                    } py-2.5 rounded-2xl border text-xs sm:text-sm text-slate-900 bg-slate-50/60 focus:bg-white focus:outline-none transition-all ${
                      errors.fullName
                        ? 'border-rose-300 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20'
                        : 'border-slate-200 focus:border-[#2d126b] focus:ring-2 focus:ring-[#2d126b]/15'
                    }`}
                  />
                </div>
                {errors.fullName && (
                  <p className="text-[11px] text-rose-600 font-semibold mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    <span>{errors.fullName}</span>
                  </p>
                )}
              </div>

              {/* Grid: Email & Phone Number */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {/* Field 2: Email */}
                <div>
                  <label
                    htmlFor="email"
                    className="block text-xs font-bold text-slate-700 mb-1"
                  >
                    {t.email}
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
                      id="email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder={t.emailPlaceholder}
                      className={`w-full ${
                        isRtl ? 'pr-10 pl-4' : 'pl-10 pr-4'
                      } py-2.5 rounded-2xl border text-xs sm:text-sm text-slate-900 bg-slate-50/60 focus:bg-white focus:outline-none transition-all ${
                        errors.email
                          ? 'border-rose-300 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20'
                          : 'border-slate-200 focus:border-[#2d126b] focus:ring-2 focus:ring-[#2d126b]/15'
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

                {/* Field 3: Phone Number */}
                <div>
                  <label
                    htmlFor="phone"
                    className="block text-xs font-bold text-slate-700 mb-1"
                  >
                    {t.phone}
                  </label>
                  <div className="relative">
                    <div
                      className={`absolute inset-y-0 ${
                        isRtl ? 'right-0 pr-3.5' : 'left-0 pl-3.5'
                      } flex items-center pointer-events-none text-slate-400`}
                    >
                      <Phone className="w-4 h-4" />
                    </div>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      dir="ltr"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder={t.phonePlaceholder}
                      className={`w-full ${
                        isRtl ? 'pr-10 pl-4 text-right' : 'pl-10 pr-4'
                      } py-2.5 rounded-2xl border text-xs sm:text-sm text-slate-900 bg-slate-50/60 focus:bg-white focus:outline-none transition-all ${
                        errors.phone
                          ? 'border-rose-300 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20'
                          : 'border-slate-200 focus:border-[#2d126b] focus:ring-2 focus:ring-[#2d126b]/15'
                      }`}
                    />
                  </div>
                  {errors.phone && (
                    <p className="text-[11px] text-rose-600 font-semibold mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      <span>{errors.phone}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Grid: Password & Confirm Password */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {/* Field 4: Password */}
                <div>
                  <label
                    htmlFor="reg-password"
                    className="block text-xs font-bold text-slate-700 mb-1"
                  >
                    {t.password}
                  </label>
                  <div className="relative">
                    <div
                      className={`absolute inset-y-0 ${
                        isRtl ? 'right-0 pr-3.5' : 'left-0 pl-3.5'
                      } flex items-center pointer-events-none text-slate-400`}
                    >
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      id="reg-password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      value={formData.password}
                      onChange={handleChange}
                      placeholder={t.passwordPlaceholder}
                      className={`w-full ${
                        isRtl ? 'pr-10 pl-10' : 'pl-10 pr-10'
                      } py-2.5 rounded-2xl border text-xs sm:text-sm text-slate-900 bg-slate-50/60 focus:bg-white focus:outline-none transition-all ${
                        errors.password
                          ? 'border-rose-300 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20'
                          : 'border-slate-200 focus:border-[#2d126b] focus:ring-2 focus:ring-[#2d126b]/15'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className={`absolute inset-y-0 ${
                        isRtl ? 'left-0 pl-3' : 'right-0 pr-3'
                      } flex items-center text-slate-400 hover:text-slate-700`}
                      aria-label="تبديل إظهار كلمة المرور"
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

                {/* Field 5: Confirm Password */}
                <div>
                  <label
                    htmlFor="confirmPassword"
                    className="block text-xs font-bold text-slate-700 mb-1"
                  >
                    {t.confirmPassword}
                  </label>
                  <div className="relative">
                    <div
                      className={`absolute inset-y-0 ${
                        isRtl ? 'right-0 pr-3.5' : 'left-0 pl-3.5'
                      } flex items-center pointer-events-none text-slate-400`}
                    >
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      id="confirmPassword"
                      name="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      placeholder={t.confirmPasswordPlaceholder}
                      className={`w-full ${
                        isRtl ? 'pr-10 pl-10' : 'pl-10 pr-10'
                      } py-2.5 rounded-2xl border text-xs sm:text-sm text-slate-900 bg-slate-50/60 focus:bg-white focus:outline-none transition-all ${
                        errors.confirmPassword
                          ? 'border-rose-300 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20'
                          : 'border-slate-200 focus:border-[#2d126b] focus:ring-2 focus:ring-[#2d126b]/15'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className={`absolute inset-y-0 ${
                        isRtl ? 'left-0 pl-3' : 'right-0 pr-3'
                      } flex items-center text-slate-400 hover:text-slate-700`}
                      aria-label="تبديل إظهار تأكيد كلمة المرور"
                    >
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {errors.confirmPassword && (
                    <p className="text-[11px] text-rose-600 font-semibold mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      <span>{errors.confirmPassword}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Password Strength Indicator */}
              {formData.password && (
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="flex items-center justify-between text-[11px] font-bold mb-1">
                    <span className="text-slate-500">قوة كلمة المرور:</span>
                    <span
                      className={
                        passwordStrength.score === 1
                          ? 'text-rose-600'
                          : passwordStrength.score === 2
                          ? 'text-amber-600'
                          : 'text-emerald-600'
                      }
                    >
                      {passwordStrength.label}
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${passwordStrength.color}`}
                      style={{ width: passwordStrength.width }}
                    />
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1">
                    {t.passwordHint}
                  </p>
                </div>
              )}

              {/* Terms & Conditions Agreement */}
              <div>
                <label className="flex items-start gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    name="agreeTerms"
                    checked={formData.agreeTerms}
                    onChange={handleChange}
                    className="w-4 h-4 mt-0.5 rounded text-[#2d126b] focus:ring-[#2d126b] border-slate-300"
                  />
                  <span className="text-xs text-slate-600 leading-relaxed">
                    {t.agreeTerms}
                  </span>
                </label>
                {errors.agreeTerms && (
                  <p className="text-[11px] text-rose-600 font-semibold mt-1">
                    {errors.agreeTerms}
                  </p>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading || registerSuccess}
                className="w-full mt-2 py-3.5 px-6 rounded-2xl bg-[#2d126b] hover:bg-[#3f169f] text-white font-bold text-sm shadow-md shadow-indigo-900/20 hover:shadow-lg transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 active:scale-[0.99]"
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>{t.signingUp}</span>
                  </>
                ) : (
                  <span>{t.signUpBtn}</span>
                )}
              </button>
            </form>
          </div>

          {/* Navigation to Login */}
          <div className="pt-6 mt-6 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-600">
              {t.alreadyHaveAccount}{' '}
              <Link
                to={`/login${redirectTarget !== '/' ? `?redirect=${encodeURIComponent(redirectTarget)}` : ''}`}
                className="font-bold text-[#e4007f] hover:text-[#cc0072] hover:underline"
              >
                {t.signInBtn}
              </Link>
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};

