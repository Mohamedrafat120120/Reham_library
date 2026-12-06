import React from 'react';
import { Truck, Sparkles, MessageCircle, Phone } from 'lucide-react';
import { STORE_CONFIG } from '../../config/storeConfig';

export const AnnouncementBar = () => {
  return (
    <div className="bg-[#17063d] text-purple-100 text-xs py-1.5 sm:py-2 px-3 sm:px-4 border-b border-[#2d126b]/50">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-1 sm:gap-3 text-center sm:text-right">
        {/* Special Promo / Free Shipping */}
        <div className="flex items-center gap-1.5 sm:gap-2 font-medium text-[11px] sm:text-xs">
          <span className="inline-flex items-center gap-1 text-pink-300 bg-[#e4007f]/20 border border-[#e4007f]/30 px-2 py-0.5 rounded-full text-[10px] sm:text-[11px] font-bold shrink-0">
            <Sparkles className="w-3 h-3 text-[#ff5cae]" />
            عرض خاص
          </span>
          <span className="hidden md:inline">
            شحن مجاني للطلبات الأكثر من {STORE_CONFIG.shipping.freeShippingThreshold} جنيه!
          </span>
          <span className="md:hidden">
            شحن مجاني فوق {STORE_CONFIG.shipping.freeShippingThreshold} ج.م
          </span>
        </div>

        {/* WhatsApp & InstaPay quick note */}
        <div className="flex items-center justify-center gap-3 sm:gap-4 text-[10.5px] sm:text-[11px] text-slate-400">
          <div className="flex items-center gap-1.5 hover:text-white transition-colors">
            <span className="w-2 h-2 rounded-full bg-purple-400 animate-pulse shrink-0" />
            <span className="hidden sm:inline">الدفع عبر InstaPay متاح</span>
            <span className="sm:hidden">InstaPay متاح</span>
          </div>

          <span className="text-purple-400/50">•</span>

          <a
            href={`https://wa.me/${STORE_CONFIG.whatsappNumber}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-emerald-400 hover:text-emerald-300 font-semibold transition-colors"
          >
            <MessageCircle className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden md:inline">خدمة العملاء:</span>
            <span dir="ltr">{STORE_CONFIG.displayWhatsappNumber}</span>
          </a>
        </div>
      </div>
    </div>
  );
};
