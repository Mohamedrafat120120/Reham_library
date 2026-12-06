import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, LogIn, UserPlus, X, Sparkles } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';

export const AuthPromptModal = () => {
  const { authPrompt, closeAuthPrompt } = useAuth();
  const { isRtl, t } = useLanguage();
  const navigate = useNavigate();

  if (!authPrompt.isOpen) return null;

  const handleLoginClick = () => {
    closeAuthPrompt();
    const redirectUrl = authPrompt.redirectTo || window.location.pathname;
    navigate(`/login?redirect=${encodeURIComponent(redirectUrl)}`);
  };

  const handleRegisterClick = () => {
    closeAuthPrompt();
    const redirectUrl = authPrompt.redirectTo || window.location.pathname;
    navigate(`/register?redirect=${encodeURIComponent(redirectUrl)}`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity animate-fade-in"
        onClick={closeAuthPrompt}
      />

      {/* Modal Dialog */}
      <div
        className="relative bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-purple-100 animate-scale-up z-10 text-center"
        dir={isRtl ? 'rtl' : 'ltr'}
      >
        {/* Close button */}
        <button
          type="button"
          onClick={closeAuthPrompt}
          className={`absolute top-4 ${isRtl ? 'left-4' : 'right-4'} p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors`}
          aria-label={t.cancel}
        >
          <X className="w-5 h-5" />
        </button>

        {/* Brand Icon Header */}
        <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#2d126b] via-[#6c32df] to-[#e4007f] p-0.5 shadow-lg shadow-purple-500/20 mb-4 flex items-center justify-center">
          <div className="w-full h-full bg-white rounded-[14px] flex items-center justify-center text-[#2d126b]">
            <Lock className="w-8 h-8 text-[#2d126b]" />
          </div>
        </div>

        {/* Title & Message */}
        <h3 className="text-xl sm:text-2xl font-black text-slate-900 mb-2">
          {authPrompt.title || t.authRequiredTitle}
        </h3>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-6 px-2">
          {authPrompt.message || t.authRequiredCartDesc}
        </p>

        {/* Benefits Pill */}
        <div className="bg-purple-50/70 border border-purple-100 rounded-2xl p-3.5 mb-6 text-xs text-purple-900 font-medium flex items-center justify-center gap-2">
          <Sparkles className="w-4 h-4 text-[#e4007f] shrink-0" />
          <span>حسابك يمكنك من تتبع الطلبات، حفظ المفضلة، وعروض حصرية</span>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2.5">
          <button
            type="button"
            onClick={handleLoginClick}
            className="w-full py-3.5 px-5 rounded-2xl bg-[#2d126b] hover:bg-[#3f169f] text-white font-bold text-sm shadow-md shadow-indigo-900/20 hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2 active:scale-[0.98]"
          >
            <LogIn className="w-4 h-4" />
            <span>{t.loginNow}</span>
          </button>

          <button
            type="button"
            onClick={handleRegisterClick}
            className="w-full py-3 px-5 rounded-2xl bg-slate-100 hover:bg-slate-200/80 text-slate-800 font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-2"
          >
            <UserPlus className="w-4 h-4 text-[#e4007f]" />
            <span>{t.createAccount}</span>
          </button>

          <button
            type="button"
            onClick={closeAuthPrompt}
            className="w-full py-2 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
          >
            {t.cancel}
          </button>
        </div>
      </div>
    </div>
  );
};

