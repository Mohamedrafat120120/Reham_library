import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, MessageCircle, ArrowLeft } from 'lucide-react';
import { STORE_CONFIG } from '../../config/storeConfig';

export const CallToActionSection = () => {
  return (
    <section className="py-16 sm:py-20 bg-gradient-to-br from-[#1a0746] via-[#2d126b] to-[#12042f] text-white relative overflow-hidden">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10 space-y-6">
        
        <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center mx-auto text-[#ff5cae] shadow-xl">
          <BookOpen className="w-8 h-8" />
        </div>

        <h2 className="text-xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-white leading-tight">
          جاهز لاختيار طلبك القادم؟
        </h2>

        <p className="text-purple-100/90 text-xs sm:text-base max-w-2xl mx-auto leading-relaxed">
          انضم إلى آلاف العملاء في مصر واستمتع بخدمة شحن سريعة لعنوان منزلك، مع سهولة تامة في الطلب عبر الواتساب والدفع عبر إنستاباي.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 pt-2">
          <Link
            to="/books"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-3.5 sm:py-4 rounded-2xl bg-[#e4007f] hover:bg-[#cc0072] text-white font-black text-sm sm:text-base shadow-xl shadow-[#e4007f]/30 transition-all active:scale-95"
          >
            <span>ابدأ تصفح المنتجات الآن</span>
            <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
          </Link>

          <a
            href={`https://wa.me/${STORE_CONFIG.whatsappNumber}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-3.5 sm:py-4 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm sm:text-base shadow-xl shadow-emerald-600/20 transition-all active:scale-95"
          >
            <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5" />
            <span>طلب مباشر عبر واتساب</span>
          </a>
        </div>

      </div>
    </section>
  );
};
