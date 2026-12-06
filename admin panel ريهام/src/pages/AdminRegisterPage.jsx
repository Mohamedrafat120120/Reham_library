import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User,
  Mail,
  Lock,
  KeyRound,
  Eye,
  EyeOff,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Info,
  Check,
  Building
} from 'lucide-react';
import { useAdminAuth } from '../context/AdminAuthContext';
import { useAdmin } from '../context/AdminContext';

export function AdminRegisterPage() {
  const navigate = useNavigate();
  const { adminRegister, verifyInvitationCode } = useAdminAuth();
  const { addToast } = useAdmin();

  // Form state
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    inviteCode: ''
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const [registerSuccess, setRegisterSuccess] = useState(false);

  // Invite code live verification state
  const [inviteStatus, setInviteStatus] = useState(null); // null | { valid: true, department } | { valid: false, message }
  const [isCheckingInvite, setIsCheckingInvite] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
    if (serverError) {
      setServerError('');
    }

    // Reset invite status on change
    if (name === 'inviteCode') {
      setInviteStatus(null);
    }
  };

  // Live verify invite code button
  const handleVerifyInvite = async () => {
    if (!formData.inviteCode.trim()) {
      setErrors((prev) => ({ ...prev, inviteCode: 'يرجى كتابة رمز الدعوة أولاً' }));
      return;
    }
    setIsCheckingInvite(true);
    try {
      const res = await verifyInvitationCode(formData.inviteCode);
      setInviteStatus(res);
      if (res.valid) {
        addToast(`كود الدعوة صالح ومصرح به لقسم: ${res.department}`, 'success');
      } else {
        addToast(res.message || 'كود الدعوة غير معتمد', 'error');
      }
    } finally {
      setIsCheckingInvite(false);
    }
  };

  // Fast test fill helper
  const handleLoadDemoInvite = () => {
    setFormData((prev) => ({
      ...prev,
      inviteCode: 'REHAM-ADMIN-INVITE-2026'
    }));
    setInviteStatus({
      valid: true,
      department: 'إدارة العمليات',
      assignedRole: 'admin'
    });
    addToast('تم تحميل رمز الدعوة التجريبي المصرح به', 'info');
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = 'يرجى إدخال اسم المسؤول بالكامل';
    } else if (formData.fullName.trim().length < 3) {
      newErrors.fullName = 'الاسم يجب ألا يقل عن 3 أحرف';
    }

    const emailVal = formData.email.trim();
    if (!emailVal) {
      newErrors.email = 'يرجى إدخال البريد الإلكتروني';
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(emailVal)) {
        newErrors.email = 'صيغة البريد الإلكتروني غير صحيحة';
      }
    }

    if (!formData.inviteCode.trim()) {
      newErrors.inviteCode = 'رمز الدعوة الإداري مطلوب للتسجيل';
    }

    if (!formData.password) {
      newErrors.password = 'يرجى إدخال كلمة المرور';
    } else if (formData.password.length < 6) {
      newErrors.password = 'كلمة المرور يجب ألا تقل عن 6 أحرف';
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'يرجى تأكيد كلمة المرور';
    } else if (formData.confirmPassword !== formData.password) {
      newErrors.confirmPassword = 'كلمتا المرور غير متطابقتين';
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
      const res = await adminRegister({
        fullName: formData.fullName,
        email: formData.email,
        password: formData.password,
        inviteCode: formData.inviteCode
      });

      if (res.success) {
        setRegisterSuccess(true);
        addToast('تم إنشاء حساب المسؤول بنجاح! جاري التوجيه للوحة التحكم...', 'success');
        setTimeout(() => {
          navigate('/admin/dashboard', { replace: true });
        }, 800);
      } else {
        setServerError(res.message);
        addToast(res.message, 'error');
      }
    } catch {
      setServerError('حدث خطأ أثناء معالجة التسجيل، يرجى إعادة المحاولة.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100/80 flex flex-col justify-center py-10 sm:px-6 lg:px-8" dir="rtl">
      
      {/* Brand Header */}
      <div className="sm:mx-auto sm:w-full sm:max-w-lg text-center">
        <div className="inline-flex items-center justify-center bg-white px-4 py-2.5 rounded-2xl shadow-sm border border-gray-200/80 mb-4">
          <img
            src="/logo.jpg"
            alt="مكتبة ريهام"
            className="h-12 sm:h-14 w-auto object-contain"
          />
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
          تسجيل مسؤول جديد
        </h2>
        <p className="mt-1 text-xs sm:text-sm text-gray-500 font-medium">
          لوحة تحكم متجر ريهام • نظام التسجيل المقيد بالدعوات
        </p>
      </div>

      {/* Main Card */}
      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-lg px-4 sm:px-0">
        <div className="bg-white py-8 px-5 sm:px-10 shadow-sm border border-gray-200/90 rounded-2xl sm:rounded-3xl">
          
          {/* Important Security Notice Banner */}
          <div className="mb-6 p-4 rounded-xl bg-indigo-50/80 border border-indigo-200/70 text-indigo-950 text-xs leading-relaxed">
            <div className="flex items-center gap-2 font-bold text-indigo-900 mb-1">
              <ShieldCheck className="w-4 h-4 text-indigo-600" />
              <span>إشعار أمني: التسجيل الإداري مقيد بالدعوات فقط</span>
            </div>
            <p className="opacity-90">
              لا يمكن إنشاء حساب مسؤول دون امتلاك <strong>كود دعوة معتمد</strong> صادر عن الإدارة العليا.
              يتم التحقق من الصلاحيات وربط الحساب بالقسم الإداري المخصص.
            </p>
          </div>

          {/* Server Error Alert */}
          {serverError && (
            <div className="mb-5 p-4 rounded-xl bg-rose-50 text-rose-800 border border-rose-200 text-xs sm:text-sm font-semibold flex items-start gap-3 animate-in fade-in zoom-in-95">
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">تعذر إتمام التسجيل الإداري</p>
                <p className="mt-0.5 text-xs opacity-90">{serverError}</p>
              </div>
            </div>
          )}

          {/* Success Alert */}
          {registerSuccess && (
            <div className="mb-5 p-4 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs sm:text-sm font-bold flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>تم التحقق من كود الدعوة وتفعيل الحساب الإداري بنجاح!</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            
            {/* Field: Full Name */}
            <div>
              <label htmlFor="reg-fullname" className="block text-xs font-bold text-gray-700 mb-1.5">
                الاسم بالكامل
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-gray-400">
                  <User className="w-4 h-4" />
                </div>
                <input
                  id="reg-fullname"
                  name="fullName"
                  type="text"
                  value={formData.fullName}
                  onChange={handleChange}
                  placeholder="مثال: أ. محمد عبد الرحمن"
                  className={`w-full pr-10 pl-4 py-2.5 rounded-xl border text-xs sm:text-sm text-gray-900 bg-gray-50/60 focus:bg-white focus:outline-none transition-all ${
                    errors.fullName
                      ? 'border-rose-300 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20'
                      : 'border-gray-200 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/15'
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

            {/* Field: Email */}
            <div>
              <label htmlFor="reg-email" className="block text-xs font-bold text-gray-700 mb-1.5">
                البريد الإلكتروني الإداري
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-gray-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  id="reg-email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="manager@rehamstore.com"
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

            {/* Field: Admin Invitation Code */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="reg-invite" className="block text-xs font-bold text-gray-700">
                  كود الدعوة الإداري (Invitation Code)
                </label>
                <button
                  type="button"
                  onClick={handleLoadDemoInvite}
                  className="text-[11px] font-bold text-indigo-600 hover:text-indigo-800"
                >
                  ⚡ تعبئة رمز دعوة تجريبي
                </button>
              </div>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-gray-400">
                    <KeyRound className="w-4 h-4" />
                  </div>
                  <input
                    id="reg-invite"
                    name="inviteCode"
                    type="text"
                    dir="ltr"
                    value={formData.inviteCode}
                    onChange={handleChange}
                    placeholder="REHAM-ADMIN-INVITE-2026"
                    className={`w-full pr-10 pl-4 py-2.5 rounded-xl border font-mono uppercase text-xs sm:text-sm text-gray-900 bg-gray-50/60 focus:bg-white focus:outline-none transition-all ${
                      errors.inviteCode
                        ? 'border-rose-300 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20'
                        : 'border-gray-200 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/15'
                    }`}
                  />
                </div>
                <button
                  type="button"
                  onClick={handleVerifyInvite}
                  disabled={isCheckingInvite}
                  className="px-3.5 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold shrink-0 transition-colors"
                >
                  {isCheckingInvite ? 'فحص...' : 'تحقق'}
                </button>
              </div>

              {/* Live Invite Verification Feedback */}
              {inviteStatus && (
                <div
                  className={`mt-2 p-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
                    inviteStatus.valid
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-rose-50 text-rose-800 border border-rose-200'
                  }`}
                >
                  {inviteStatus.valid ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-600" />
                      <span>دعوة معتمدة • القسم: {inviteStatus.department}</span>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="w-4 h-4 text-rose-600" />
                      <span>{inviteStatus.message}</span>
                    </>
                  )}
                </div>
              )}

              {errors.inviteCode && (
                <p className="text-[11px] text-rose-600 font-semibold mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  <span>{errors.inviteCode}</span>
                </p>
              )}
            </div>

            {/* Grid: Password & Confirm Password */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              
              {/* Field: Password */}
              <div>
                <label htmlFor="reg-pwd" className="block text-xs font-bold text-gray-700 mb-1.5">
                  كلمة المرور
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-gray-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    id="reg-pwd"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="••••••••••••"
                    className={`w-full pr-10 pl-10 py-2.5 rounded-xl border text-xs sm:text-sm text-gray-900 bg-gray-50/60 focus:bg-white focus:outline-none transition-all ${
                      errors.password
                        ? 'border-rose-300 focus:border-rose-500'
                        : 'border-gray-200 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/15'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-[11px] text-rose-600 font-semibold mt-1">
                    {errors.password}
                  </p>
                )}
              </div>

              {/* Field: Confirm Password */}
              <div>
                <label htmlFor="reg-conf-pwd" className="block text-xs font-bold text-gray-700 mb-1.5">
                  تأكيد كلمة المرور
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-gray-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    id="reg-conf-pwd"
                    name="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="••••••••••••"
                    className={`w-full pr-10 pl-10 py-2.5 rounded-xl border text-xs sm:text-sm text-gray-900 bg-gray-50/60 focus:bg-white focus:outline-none transition-all ${
                      errors.confirmPassword
                        ? 'border-rose-300 focus:border-rose-500'
                        : 'border-gray-200 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/15'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400 hover:text-gray-600"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="text-[11px] text-rose-600 font-semibold mt-1">
                    {errors.confirmPassword}
                  </p>
                )}
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading || registerSuccess}
              className="w-full mt-4 py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs sm:text-sm shadow-xs hover:shadow-md transition-all duration-150 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>جاري التحقق وتفعيل الحساب...</span>
                </>
              ) : (
                <span>إنشاء حساب مسؤول وتفعيل الدخول</span>
              )}
            </button>
          </form>

          {/* Link back to Admin Login */}
          <div className="mt-6 pt-4 border-t border-gray-100 text-center">
            <p className="text-xs text-gray-500">
              لديك حساب مسؤول مسجل بالفعل؟{' '}
              <Link
                to="/admin/login"
                className="font-bold text-indigo-600 hover:text-indigo-800 hover:underline"
              >
                تسجيل الدخول إلى لوحة التحكم
              </Link>
            </p>
          </div>

        </div>
      </div>

    </div>
  );
}
