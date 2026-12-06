import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Mail,
  Lock,
  KeyRound,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  Phone,
  MessageCircle,
  HelpCircle,
  Globe
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useToast } from '../contexts/ToastContext';
import { STORE_CONFIG } from '../config/storeConfig';

export const ForgotPasswordPage = () => {
  const navigate = useNavigate();
  const { requestPasswordReset, resetPassword } = useAuth();
  const { isRtl, toggleLanguage, t } = useLanguage();
  const { addToast } = useToast();

  // Multi-step flow: 1 = Request Code, 2 = Enter OTP & New Password, 3 = Completed
  const [step, setStep] = useState(1);

  // Form states
  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Status states
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);
  const [issuedCodeHint, setIssuedCodeHint] = useState('');

  // Resend countdown timer
  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

  const validateStep1 = () => {
    const errs = {};
    const val = emailOrPhone.trim();
    if (!val) {
      errs.emailOrPhone = t.errRequired;
    } else if (val.includes('@')) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(val)) {
        errs.emailOrPhone = t.errInvalidEmail;
      }
    } else {
      const cleanPhone = val.replace(/[\s-+]/g, '');
      if (cleanPhone.length < 10) {
        errs.emailOrPhone = t.errInvalidPhone;
      }
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateStep2 = () => {
    const errs = {};
    if (!code.trim()) {
      errs.code = t.errRequired;
    } else if (code.trim().length < 4) {
      errs.code = 'يرجى إدخال رمز التحقق كاملاً';
    }

    if (!newPassword) {
      errs.newPassword = t.errRequired;
    } else if (newPassword.length < 6) {
      errs.newPassword = t.errShortPassword;
    }

    if (!confirmPassword) {
      errs.confirmPassword = t.errRequired;
    } else if (confirmPassword !== newPassword) {
      errs.confirmPassword = t.errPasswordMismatch;
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // Step 1: Send recovery OTP
  const handleRequestCode = async (e) => {
    e.preventDefault();
    if (!validateStep1()) return;

    setIsLoading(true);
    setServerError('');

    try {
      const res = await requestPasswordReset(emailOrPhone);
      if (res.success) {
        setStep(2);
        setResendCooldown(45);
        if (res.code) {
          setIssuedCodeHint(res.code);
        }
        addToast(t.successResetSent, 'success');
      } else {
        setServerError(res.message || t.errInvalidCredentials);
        addToast(res.message || t.errInvalidCredentials, 'error');
      }
    } catch {
      setServerError('تعذر إرسال رمز التحقق، يرجى المحاولة مرة أخرى');
    } finally {
      setIsLoading(false);
    }
  };

  // Step 2: Confirm OTP & set new password
  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!validateStep2()) return;

    setIsLoading(true);
    setServerError('');

    try {
      const res = await resetPassword({
        emailOrPhone,
        code: code.trim(),
        newPassword
      });

      if (res.success) {
        setStep(3);
        addToast(t.successPasswordChanged, 'success');
      } else {
        setServerError(res.message || t.errOtpInvalid);
        addToast(res.message || t.errOtpInvalid, 'error');
      }
    } catch {
      setServerError('حدث خطأ أثناء تحديث كلمة المرور');
    } finally {
      setIsLoading(false);
    }
  };

  // Resend code handler
  const handleResendCode = async () => {
    if (resendCooldown > 0) return;
    setIsLoading(true);
    setServerError('');
    try {
      const res = await requestPasswordReset(emailOrPhone);
      if (res.success) {
        setResendCooldown(45);
        if (res.code) setIssuedCodeHint(res.code);
        addToast('تم إعادة إرسال رمز التحقق بنجاح', 'info');
      }
    } catch {
      setServerError('تعذر إعادة إرسال الرمز');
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
      <div className="w-full max-w-xl bg-white rounded-3xl shadow-xl shadow-purple-950/5 border border-slate-200/80 p-6 sm:p-10 relative overflow-hidden">
        
        {/* Subtle decorative glow */}
        <div className="absolute -top-12 -right-12 w-36 h-36 rounded-full bg-[#e4007f]/10 blur-2xl pointer-events-none" />
        <div className="absolute -bottom-12 -left-12 w-36 h-36 rounded-full bg-[#834eec]/10 blur-2xl pointer-events-none" />

        {/* Top Header: Back to Login & Language Switcher */}
        <div className="flex items-center justify-between pb-6 mb-6 border-b border-slate-100 relative z-10">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-blue-900 transition-colors"
          >
            <BackArrow className="w-4 h-4" />
            <span>العودة لتسجيل الدخول</span>
          </Link>

          <button
            type="button"
            onClick={toggleLanguage}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-purple-50 text-[#2d126b] hover:bg-purple-100 border border-purple-200/60 transition-colors"
          >
            <Globe className="w-3.5 h-3.5 text-[#e4007f]" />
            <span>{t.langToggle}</span>
          </button>
        </div>

        {/* Center Brand Icon */}
        <div className="text-center relative z-10 mb-6">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#2d126b] via-[#6c32df] to-[#e4007f] p-0.5 shadow-lg shadow-purple-500/20 mb-3 flex items-center justify-center">
            <div className="w-full h-full bg-white rounded-[14px] flex items-center justify-center text-[#2d126b]">
              <KeyRound className="w-8 h-8 text-[#2d126b]" />
            </div>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            {t.forgotPassword}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-sm mx-auto">
            {step === 1 && t.forgotPasswordSub}
            {step === 2 && `${t.enterOtpSent}: ${emailOrPhone}`}
            {step === 3 && t.successPasswordChanged}
          </p>
        </div>

        {/* Server Error Message */}
        {serverError && (
          <div className="mb-5 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2.5 animate-shake">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{serverError}</span>
          </div>
        )}

        {/* STEP 1: Enter Email or Phone */}
        {step === 1 && (
          <form onSubmit={handleRequestCode} noValidate className="space-y-4 relative z-10">
            <div>
              <label
                htmlFor="forgot-emailOrPhone"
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
                  id="forgot-emailOrPhone"
                  type="text"
                  value={emailOrPhone}
                  onChange={(e) => {
                    setEmailOrPhone(e.target.value);
                    if (errors.emailOrPhone) setErrors({});
                  }}
                  placeholder={t.emailOrPhonePlaceholder}
                  className={`w-full ${
                    isRtl ? 'pr-10 pl-4' : 'pl-10 pr-4'
                  } py-3 rounded-2xl border text-xs sm:text-sm text-slate-900 bg-slate-50/60 focus:bg-white focus:outline-none transition-all ${
                    errors.emailOrPhone
                      ? 'border-rose-300 focus:border-rose-500'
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

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 py-3.5 px-6 rounded-2xl bg-[#2d126b] hover:bg-[#3f169f] text-white font-bold text-sm shadow-md shadow-indigo-900/20 hover:shadow-lg transition-all duration-200 disabled:opacity-70 flex items-center justify-center gap-2 active:scale-[0.99]"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>{t.sendingCode}</span>
                </>
              ) : (
                <span>{t.sendResetCode}</span>
              )}
            </button>
          </form>
        )}

        {/* STEP 2: Enter OTP & New Password */}
        {step === 2 && (
          <form onSubmit={handleResetPassword} noValidate className="space-y-4 relative z-10 animate-fade-in">
            {/* Demo Testing Hint Banner */}
            {issuedCodeHint && (
              <div className="p-3 rounded-xl bg-purple-50 border border-purple-200 text-purple-900 text-xs flex items-center justify-between">
                <span>كود التحقق التجريبي للاختبار السريع:</span>
                <span className="font-mono font-black text-sm text-[#e4007f] bg-white px-2 py-0.5 rounded border border-purple-200 select-all">
                  {issuedCodeHint}
                </span>
              </div>
            )}

            {/* Field: OTP Verification Code */}
            <div>
              <label htmlFor="otp-code" className="block text-xs font-bold text-slate-700 mb-1.5">
                {t.verificationCode}
              </label>
              <input
                id="otp-code"
                type="text"
                dir="ltr"
                maxLength={6}
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  if (errors.code) setErrors((prev) => ({ ...prev, code: null }));
                }}
                placeholder="123456"
                className="w-full py-3 px-4 rounded-2xl border border-slate-200 text-center font-mono font-bold text-lg sm:text-xl tracking-widest bg-slate-50/60 focus:bg-white focus:border-[#2d126b] focus:ring-2 focus:ring-[#2d126b]/15 focus:outline-none transition-all"
              />
              {errors.code && (
                <p className="text-[11px] text-rose-600 font-semibold mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  <span>{errors.code}</span>
                </p>
              )}
            </div>

            {/* Field: New Password */}
            <div>
              <label htmlFor="new-password" className="block text-xs font-bold text-slate-700 mb-1.5">
                {t.newPassword}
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
                  id="new-password"
                  type={showPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value);
                    if (errors.newPassword) setErrors((prev) => ({ ...prev, newPassword: null }));
                  }}
                  placeholder={t.newPasswordPlaceholder}
                  className={`w-full ${
                    isRtl ? 'pr-10 pl-10' : 'pl-10 pr-10'
                  } py-2.5 sm:py-3 rounded-2xl border text-xs sm:text-sm text-slate-900 bg-slate-50/60 focus:bg-white focus:outline-none transition-all ${
                    errors.newPassword
                      ? 'border-rose-300 focus:border-rose-500'
                      : 'border-slate-200 focus:border-[#2d126b] focus:ring-2 focus:ring-[#2d126b]/15'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className={`absolute inset-y-0 ${
                    isRtl ? 'left-0 pl-3' : 'right-0 pr-3'
                  } flex items-center text-slate-400 hover:text-slate-700`}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.newPassword && (
                <p className="text-[11px] text-rose-600 font-semibold mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  <span>{errors.newPassword}</span>
                </p>
              )}
            </div>

            {/* Field: Confirm New Password */}
            <div>
              <label htmlFor="confirm-new-password" className="block text-xs font-bold text-slate-700 mb-1.5">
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
                  id="confirm-new-password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (errors.confirmPassword) setErrors((prev) => ({ ...prev, confirmPassword: null }));
                  }}
                  placeholder={t.confirmPasswordPlaceholder}
                  className={`w-full ${
                    isRtl ? 'pr-10 pl-10' : 'pl-10 pr-10'
                  } py-2.5 sm:py-3 rounded-2xl border text-xs sm:text-sm text-slate-900 bg-slate-50/60 focus:bg-white focus:outline-none transition-all ${
                    errors.confirmPassword
                      ? 'border-rose-300 focus:border-rose-500'
                      : 'border-slate-200 focus:border-[#2d126b] focus:ring-2 focus:ring-[#2d126b]/15'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className={`absolute inset-y-0 ${
                    isRtl ? 'left-0 pl-3' : 'right-0 pr-3'
                  } flex items-center text-slate-400 hover:text-slate-700`}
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

            {/* Resend Code Trigger */}
            <div className="flex items-center justify-between text-xs pt-1">
              <button
                type="button"
                onClick={handleResendCode}
                disabled={resendCooldown > 0 || isLoading}
                className="font-bold text-[#e4007f] hover:text-[#cc0072] disabled:text-slate-400 disabled:cursor-not-allowed transition-colors"
              >
                {resendCooldown > 0
                  ? `${t.resendIn} ${resendCooldown} ${t.seconds}`
                  : t.resendCode}
              </button>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="text-slate-500 hover:text-slate-800 underline"
              >
                تغيير البريد أو الهاتف
              </button>
            </div>

            {/* Submit Reset */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 py-3.5 px-6 rounded-2xl bg-[#2d126b] hover:bg-[#3f169f] text-white font-bold text-sm shadow-md shadow-indigo-900/20 hover:shadow-lg transition-all duration-200 disabled:opacity-70 flex items-center justify-center gap-2 active:scale-[0.99]"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>{t.resettingPassword}</span>
                </>
              ) : (
                <span>{t.resetPasswordBtn}</span>
              )}
            </button>
          </form>
        )}

        {/* STEP 3: Success Confirmation */}
        {step === 3 && (
          <div className="text-center py-6 animate-scale-up relative z-10 space-y-4">
            <div className="mx-auto w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h2 className="text-xl font-black text-slate-900">
              تم تغيير كلمة المرور بنجاح!
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 max-w-sm mx-auto">
              يمكنك الآن استخدام كلمة المرور الجديدة لتسجيل الدخول ومتابعة تصفح وتسوق كتبك وأدواتك المفضلة.
            </p>
            <div className="pt-2">
              <Link
                to="/login"
                className="inline-flex items-center justify-center w-full py-3.5 px-6 rounded-2xl bg-[#2d126b] hover:bg-[#3f169f] text-white font-bold text-sm shadow-md transition-all active:scale-[0.99]"
              >
                {t.signInBtn}
              </Link>
            </div>
          </div>
        )}

        {/* Support Footer link */}
        <div className="pt-6 mt-6 border-t border-slate-100 text-center relative z-10">
          <p className="text-xs text-slate-500 flex items-center justify-center gap-1.5">
            <HelpCircle className="w-4 h-4 text-slate-400" />
            <span>هل تواجه مشكلة؟</span>
            <a
              href={`https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent('مرحباً مكتبة ريهام، أحتاج مساعدة في استعادة حسابي')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-emerald-600 hover:underline flex items-center gap-1"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>تواصل مع الدعم عبر واتساب</span>
            </a>
          </p>
        </div>

      </div>
    </div>
  );
};

