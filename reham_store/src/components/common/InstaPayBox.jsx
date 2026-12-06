import React, { useState } from 'react';
import { Copy, Check, ShieldCheck, ArrowLeft, Smartphone, Building } from 'lucide-react';
import { STORE_CONFIG } from '../../config/storeConfig';
import { useToast } from '../../contexts/ToastContext';

export const InstaPayBox = ({ compact = false, highlight = false }) => {
  const [copied, setCopied] = useState(false);
  const { addToast } = useToast();

  const handleCopy = () => {
    navigator.clipboard.writeText(STORE_CONFIG.instaPay.username);
    setCopied(true);
    addToast('تم نسخ حساب InstaPay إلى الحافظة بنجاح ✅', 'success');
    setTimeout(() => {
      setCopied(false);
    }, 2500);
  };

  if (compact) {
    return (
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 sm:gap-3 p-3 sm:p-3.5 rounded-xl bg-purple-50/80 border border-purple-200">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-purple-600 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
            IP
          </div>
          <div className="min-w-0">
            <div className="text-[11px] sm:text-xs text-purple-900 font-semibold">حساب InstaPay المعتمد:</div>
            <div className="text-xs sm:text-sm font-bold text-purple-950 font-mono truncate select-all" dir="ltr">
              {STORE_CONFIG.instaPay.username}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className={`w-full sm:w-auto flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 cursor-pointer ${
            copied
              ? 'bg-emerald-600 text-white'
              : 'bg-purple-600 hover:bg-purple-700 text-white shadow-xs'
          }`}
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? 'تم النسخ!' : 'نسخ InstaPay'}</span>
        </button>
      </div>
    );
  }

  return (
    <div
      className={`rounded-2xl border transition-all duration-300 overflow-hidden ${
        highlight
          ? 'border-purple-300 bg-gradient-to-br from-purple-50 via-white to-purple-50/50 shadow-md ring-2 ring-purple-500/20'
          : 'border-slate-200 bg-white shadow-xs'
      }`}
    >
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-purple-900 via-indigo-900 to-purple-800 text-white px-4 sm:px-5 py-3 sm:py-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center font-black text-xs sm:text-sm text-purple-200 shrink-0">
            IP
          </div>
          <div className="min-w-0">
            <h4 className="font-bold text-sm sm:text-base text-white">الدفع عن طريق InstaPay</h4>
            <p className="text-[11px] sm:text-xs text-purple-200 truncate">تحويل فوري وآمن 100% دون رسوم إضافية</p>
          </div>
        </div>
        <span className="hidden sm:inline-flex items-center gap-1 text-xs bg-white/15 px-2.5 py-1 rounded-full text-purple-100 font-medium shrink-0">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          معتمد ورسمي
        </span>
      </div>

      <div className="p-3.5 sm:p-5 space-y-4">
        {/* Copy Box */}
        <div className="bg-purple-50/70 border border-purple-200 rounded-xl p-3.5 sm:p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4">
          <div className="space-y-1 text-center sm:text-right min-w-0">
            <span className="text-[11px] sm:text-xs font-semibold text-purple-700 uppercase tracking-wider block">
              معرّف الدفع (IPA / Username):
            </span>
            <div className="text-base sm:text-xl font-bold font-mono text-purple-950 select-all break-all sm:break-normal" dir="ltr">
              {STORE_CONFIG.instaPay.username}
            </div>
            <div className="text-[11px] sm:text-xs text-slate-500 flex items-center justify-center sm:justify-start gap-1.5 pt-0.5">
              <Building className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate">{STORE_CONFIG.instaPay.accountHolderName}</span>
            </div>
          </div>

          <button
            type="button"
            id="copy-instapay-btn"
            onClick={handleCopy}
            className={`w-full sm:w-auto flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm shadow-xs transition-all active:scale-95 shrink-0 cursor-pointer ${
              copied
                ? 'bg-emerald-600 text-white'
                : 'bg-purple-700 hover:bg-purple-800 text-white hover:shadow-md'
            }`}
          >
            {copied ? (
              <>
                <Check className="w-4 h-4" />
                <span>تم النسخ بنجاح!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>نسخ InstaPay</span>
              </>
            )}
          </button>
        </div>

        {/* 3 Step Instruction Guide */}
        <div className="space-y-2 pt-1">
          <h5 className="text-xs font-bold text-slate-700">خطوات تأكيد الطلب والدفع:</h5>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-2.5 text-xs text-slate-600">
            <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100 flex items-start gap-2">
              <span className="w-5 h-5 rounded-full bg-purple-100 text-purple-700 font-bold flex items-center justify-center shrink-0 text-[11px]">
                1
              </span>
              <span>انسخ معرف الدفع وافتح تطبيق InstaPay على هاتفك وحوّل المبلغ.</span>
            </div>
            <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100 flex items-start gap-2">
              <span className="w-5 h-5 rounded-full bg-purple-100 text-purple-700 font-bold flex items-center justify-center shrink-0 text-[11px]">
                2
              </span>
              <span>احفظ لقطة شاشة (Screenshot) لعملية التحويل الناجحة.</span>
            </div>
            <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100 flex items-start gap-2">
              <span className="w-5 h-5 rounded-full bg-purple-100 text-purple-700 font-bold flex items-center justify-center shrink-0 text-[11px]">
                3
              </span>
              <span>اضغط على "تأكيد الطلب عبر WhatsApp" لإرسال بياناتك وإشعار التحويل.</span>
            </div>
          </div>
        </div>

        <div className="bg-amber-50 border border-amber-200/80 rounded-xl p-3 text-xs text-amber-900 flex items-start gap-2">
          <Smartphone className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            {STORE_CONFIG.instaPay.instructions}
          </p>
        </div>
      </div>
    </div>
  );
};
