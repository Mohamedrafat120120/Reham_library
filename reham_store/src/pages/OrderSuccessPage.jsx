import React, { useEffect, useState } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import {
  CheckCircle2,
  Copy,
  Check,
  MessageCircle,
  ShoppingBag,
  ArrowLeft,
  ShieldCheck,
  Truck,
  Sparkles,
  ExternalLink
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { STORE_CONFIG } from '../config/storeConfig';
import { orderService } from '../services/orderService';
import { useToast } from '../contexts/ToastContext';
import { formatPrice } from '../utils/formatters';
import { generateWhatsAppOrderUrl, openWhatsApp } from '../utils/whatsappHelper';

export const OrderSuccessPage = () => {
  const { orderId } = useParams();
  const location = useLocation();
  const { addToast } = useToast();

  const [order, setOrder] = useState(location.state?.order || null);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(!order);

  // Trigger celebratory confetti on mount
  useEffect(() => {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch {
      // Safe fallback
    }
  }, []);

  // Fetch order if accessed via direct URL
  useEffect(() => {
    if (!order && orderId) {
      async function loadOrder() {
        setLoading(true);
        const fetched = await orderService.getOrderById(orderId);
        setOrder(fetched);
        setLoading(false);
      }
      loadOrder();
    }
  }, [orderId, order]);

  const handleCopyInstaPay = () => {
    navigator.clipboard.writeText(STORE_CONFIG.instaPay.username);
    setCopied(true);
    addToast('تم نسخ حساب InstaPay بنجاح ✅', 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleResendWhatsApp = () => {
    if (!order) return;
    const url = generateWhatsAppOrderUrl({
      orderId: order.orderId,
      customer: order.customer,
      items: order.items || [],
      subtotal: order.subtotal || 0,
      shippingFee: order.shippingFee || 0,
      total: order.total || 0,
      governorateName: order.governorateName
    });
    openWhatsApp(url);
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12 sm:py-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Main Success Container */}
        <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 shadow-xl overflow-hidden text-center p-4 sm:p-8 lg:p-12 space-y-6 sm:space-y-8 animate-fade-in">
          
          {/* Celebratory Icon */}
          <div className="relative inline-block">
            <div className="w-16 h-16 sm:w-24 sm:h-24 rounded-2xl sm:rounded-3xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto shadow-inner border border-emerald-100 animate-pulse-subtle">
              <CheckCircle2 className="w-8 h-8 sm:w-14 sm:h-14" />
            </div>
            <div className="absolute -top-1 -right-1 bg-[#e4007f] text-white p-1 sm:p-1.5 rounded-full shadow-md">
              <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </div>

          {/* Heading */}
          <div className="space-y-1.5 sm:space-y-2">
            <h1 className="text-xl sm:text-3xl lg:text-4xl font-black text-slate-900 leading-tight">
              تم تجهيز وتسجيل طلبك بنجاح! 🎉
            </h1>
            <p className="text-xs sm:text-base text-slate-600 max-w-lg mx-auto leading-relaxed">
              شكراً لثقتك واختيارك <strong className="text-blue-900 font-bold">{STORE_CONFIG.storeName}</strong>. تم استلام تفاصيل طلبك وجاري مراجعة التحويل وتجهيز الشحنة.
            </p>
          </div>

          {/* Order Details Badge */}
          <div className="bg-slate-50 rounded-2xl border border-slate-200 p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 text-center">
            <div className="space-y-0.5 sm:space-y-1">
              <span className="text-[11px] sm:text-xs text-slate-400 font-bold">رقم الطلب المرجعي:</span>
              <div className="text-sm sm:text-lg font-black text-blue-900 font-mono select-all break-all">
                #{orderId || order?.orderId}
              </div>
            </div>

            <div className="space-y-0.5 sm:space-y-1 border-t sm:border-t-0 sm:border-x border-slate-200 pt-2.5 sm:pt-0">
              <span className="text-[11px] sm:text-xs text-slate-400 font-bold">إجمالي المبلغ المطلوب:</span>
              <div className="text-sm sm:text-lg font-black text-slate-900 font-mono">
                {formatPrice(order?.total || 0)}
              </div>
            </div>

            <div className="space-y-0.5 sm:space-y-1 border-t sm:border-t-0 border-slate-200 pt-2.5 sm:pt-0">
              <span className="text-[11px] sm:text-xs text-slate-400 font-bold">حالة الطلب:</span>
              <div>
                <span className="text-xs sm:text-sm font-bold text-amber-700 bg-amber-100/70 px-2.5 py-1 rounded-full inline-block">
                  في انتظار مراجعة التحويل
                </span>
              </div>
            </div>
          </div>

          {/* InstaPay Verification Card */}
          <div className="rounded-2xl bg-purple-50/80 border border-purple-200 p-4 sm:p-6 text-right space-y-3 sm:space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 sm:gap-2.5">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-purple-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
                  IP
                </div>
                <div>
                  <h4 className="font-bold text-xs sm:text-sm text-purple-950">حساب InstaPay للتحويل:</h4>
                  <span className="text-[11px] sm:text-xs text-purple-700">تأكد من إرسال لقطة الشاشة عبر واتساب</span>
                </div>
              </div>

              <span className="text-xs bg-purple-200/80 text-purple-900 font-bold px-2.5 py-1 rounded-full hidden sm:inline">
                دفع معتمد
              </span>
            </div>

            <div className="bg-white rounded-xl p-3 sm:p-3.5 border border-purple-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
              <span className="font-mono font-bold text-xs sm:text-base text-purple-950 select-all break-all sm:break-normal text-center sm:text-right" dir="ltr">
                {STORE_CONFIG.instaPay.username}
              </span>

              <button
                type="button"
                onClick={handleCopyInstaPay}
                className={`w-full sm:w-auto flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
                  copied
                    ? 'bg-emerald-600 text-white'
                    : 'bg-purple-700 hover:bg-purple-800 text-white shadow-xs'
                }`}
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'تم النسخ' : 'نسخ InstaPay'}</span>
              </button>
            </div>

            <p className="text-[11px] sm:text-xs text-slate-600 leading-relaxed">
              💡 <strong>تنبيه:</strong> بعد قيامك بالتحويل عبر تطبيق إنستاباي، قم بإرسال لقطة شاشة التحويل في محادثة الواتساب التي فُتحت معك لتأكيد الشحن الفوري.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 pt-1 sm:pt-2">
            <button
              type="button"
              onClick={handleResendWhatsApp}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3 sm:py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm shadow-md shadow-emerald-600/20 transition-all active:scale-95"
            >
              <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5" />
              <span>إعادة فتح محادثة WhatsApp</span>
            </button>

            <Link
              to="/books"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3 sm:py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm shadow-md transition-all active:scale-95"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>العودة إلى متجر الكتب</span>
            </Link>
          </div>

          {/* Guarantee Note */}
          <div className="pt-3 sm:pt-4 border-t border-slate-100 flex items-center justify-center gap-1.5 sm:gap-2 text-[10px] sm:text-xs text-slate-400">
            <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-500 shrink-0" />
            <span>فريق خدمة العملاء متاح للرد على استفساراتك ومتابعة الشحنة حتى باب منزلك.</span>
          </div>

        </div>

      </div>
    </div>
  );
};
