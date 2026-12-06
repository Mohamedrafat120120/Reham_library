import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Percent, Clock, ArrowLeft, ShieldCheck, Zap } from 'lucide-react';
import { STORE_CONFIG } from '../../config/storeConfig';

export const SpecialOfferBanner = () => {
  // Simple countdown timer for offer urgency
  const [timeLeft, setTimeLeft] = useState({
    hours: 18,
    minutes: 45,
    seconds: 20
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: 59, seconds: 59 };
        if (prev.hours > 0) return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return { hours: 24, minutes: 0, seconds: 0 };
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <section className="py-12 bg-[#100326] text-white relative overflow-hidden">
      {/* Background patterns */}
      <div className="absolute inset-0 bg-[radial-gradient(#4a1c9e_1px,transparent_1px)] [background-size:16px_16px] opacity-25 pointer-events-none" />
      <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-[#e4007f]/15 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 relative z-10">
        <div className="bg-gradient-to-r from-[#1b0748] via-[#2d126b] to-[#1b0748] border border-[#4a1c9e]/50 rounded-3xl p-5 sm:p-8 lg:p-12 shadow-2xl flex flex-col lg:flex-row items-center justify-between gap-6 sm:gap-8">
          
          {/* Content */}
          <div className="space-y-3 sm:space-y-4 text-center lg:text-right max-w-xl">
            <div className="inline-flex items-center gap-2 bg-[#e4007f]/20 text-pink-300 border border-[#e4007f]/30 px-3 py-1 rounded-full text-xs font-bold">
              <Zap className="w-3.5 h-3.5 fill-[#ff4ca5] text-[#ff4ca5]" />
              <span>عروض خاصة ومحدودة</span>
            </div>

            <h3 className="text-xl sm:text-3xl lg:text-4xl font-black text-white leading-tight">
              خصومات تصل حتى <span className="text-[#ff5cae]">25%</span> على الأدوات المدرسية والكتب!
            </h3>

            <p className="text-purple-100/90 text-xs sm:text-sm lg:text-base leading-relaxed">
              احصل على أقوى العروض للعودة للمدارس (Back To School)، تشكيلة الأدوات المكتبية، الهدايا، والروايات مع توصيل سريع لجميع المحافظات وتأكيد فوري عبر واتساب.
            </p>

            <div className="pt-2 flex items-center justify-center lg:justify-start gap-4">
              <Link
                to="/books?filter=offers"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 sm:px-7 py-3 sm:py-3.5 rounded-xl bg-[#e4007f] hover:bg-[#cc0072] text-white font-black text-xs sm:text-sm shadow-lg shadow-[#e4007f]/30 transition-all active:scale-95"
              >
                <span>تسوق عروض التوفير الآن</span>
                <ArrowLeft className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Countdown & InstaPay reminder box */}
          <div className="bg-white/5 border border-white/10 backdrop-blur-md rounded-2xl p-4 sm:p-6 flex flex-col items-center gap-3 sm:gap-4 text-center w-full lg:w-auto max-w-sm">
            <div className="flex items-center gap-1.5 text-xs text-pink-300 font-bold">
              <Clock className="w-4 h-4 text-[#ff5cae]" />
              <span>ينتهي هذا العرض خلال:</span>
            </div>

            {/* Timer digits */}
            <div className="flex items-center justify-center gap-1.5 sm:gap-2 text-center" dir="ltr">
              <div className="bg-[#17063d] border border-[#3e168f] rounded-xl px-2 sm:px-3 py-1.5 sm:py-2 min-w-[46px] sm:min-w-[54px]">
                <div className="text-xl sm:text-2xl font-black font-mono text-white">
                  {String(timeLeft.hours).padStart(2, '0')}
                </div>
                <div className="text-[9.5px] sm:text-[10px] text-purple-300">ساعة</div>
              </div>
              <span className="text-lg sm:text-xl font-bold text-[#ff5cae]">:</span>
              <div className="bg-[#17063d] border border-[#3e168f] rounded-xl px-2 sm:px-3 py-1.5 sm:py-2 min-w-[46px] sm:min-w-[54px]">
                <div className="text-xl sm:text-2xl font-black font-mono text-white">
                  {String(timeLeft.minutes).padStart(2, '0')}
                </div>
                <div className="text-[9.5px] sm:text-[10px] text-purple-300">دقيقة</div>
              </div>
              <span className="text-lg sm:text-xl font-bold text-[#ff5cae]">:</span>
              <div className="bg-[#17063d] border border-[#3e168f] rounded-xl px-2 sm:px-3 py-1.5 sm:py-2 min-w-[46px] sm:min-w-[54px]">
                <div className="text-xl sm:text-2xl font-black font-mono text-[#ff5cae]">
                  {String(timeLeft.seconds).padStart(2, '0')}
                </div>
                <div className="text-[9.5px] sm:text-[10px] text-purple-300">ثانية</div>
              </div>
            </div>

            <div className="w-full pt-2.5 border-t border-white/10 text-[10.5px] sm:text-[11px] text-slate-300 flex items-center justify-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
              <span>الدفع متاح فورياً عبر InstaPay</span>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
