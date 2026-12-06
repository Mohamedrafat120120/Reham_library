import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Sparkles, ArrowLeft, ShieldCheck, Truck, Star, Zap } from 'lucide-react';
import { STORE_CONFIG } from '../../config/storeConfig';

export const HeroSection = () => {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#150536] via-[#1d0847] to-[#12042f] text-white pt-10 pb-20 sm:pb-28">
      {/* Decorative Glow Elements */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#7c4de9]/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-80 h-80 bg-[#e4007f]/15 rounded-full blur-3xl pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left/Content Column (7 cols) */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-right">
            
            {/* Top Pill Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-pink-200 text-xs sm:text-sm font-semibold shadow-inner">
              <Sparkles className="w-4 h-4 text-[#ff4ca5]" />
              <span>وجهتك المتكاملة للأدوات المكتبية والهدايا والكتب في مصر</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-black leading-tight tracking-tight text-white">
              كل كتاب وهدية… <br className="hidden sm:inline" />
              <span className="bg-gradient-to-l from-[#ff66bb] via-[#e4007f] to-[#ffa1d2] bg-clip-text text-transparent">
                بداية لحكاية جديدة
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-purple-100/90 text-xs sm:text-base md:text-lg max-w-2xl mx-auto lg:mx-0 leading-relaxed font-normal">
              اكتشف تشكيلة راقية من الأدوات المدرسية والمكتبية، هدايا مميزة، لعب أطفال، وأقوى الكتب والروايات بأسعار استثنائية مع طلب سريع عبر واتساب ودفع إنستاباي.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-3 sm:gap-4 pt-2">
              <Link
                to="/books"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-3.5 sm:py-4 rounded-2xl bg-[#e4007f] hover:bg-[#cc0072] text-white font-black text-sm sm:text-base shadow-xl shadow-[#e4007f]/30 hover:shadow-[#e4007f]/40 transition-all duration-300 active:scale-95 group"
              >
                <span>تصفح المنتجات والكتب</span>
                <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5 group-hover:-translate-x-1 transition-transform" />
              </Link>

              <Link
                to="/books?filter=offers"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 sm:px-7 py-3.5 sm:py-4 rounded-2xl bg-white/10 hover:bg-white/15 text-white font-bold text-sm sm:text-base border border-white/20 backdrop-blur-md transition-all active:scale-95"
              >
                <Zap className="w-4 h-4 text-[#ff4ca5]" />
                <span>عروض وخصومات خاصة</span>
              </Link>
            </div>

            {/* Trust Mini Stats */}
            <div className="pt-4 sm:pt-6 grid grid-cols-3 gap-2 sm:gap-3 max-w-lg mx-auto lg:mx-0 border-t border-white/10 text-center">
              <div className="space-y-0.5">
                <div className="text-lg sm:text-2xl font-black text-[#ff66bb] font-mono">+1,200</div>
                <div className="text-[10px] sm:text-xs text-purple-200">عنوان ومنتج متاح</div>
              </div>
              <div className="space-y-0.5 border-x border-white/10">
                <div className="text-lg sm:text-2xl font-black text-emerald-400 font-mono">100%</div>
                <div className="text-[10px] sm:text-xs text-purple-200">منتجات أصلية معتمدة</div>
              </div>
              <div className="space-y-0.5">
                <div className="text-lg sm:text-2xl font-black text-sky-400 font-mono">24/7</div>
                <div className="text-[10px] sm:text-xs text-slate-300">دعم وطلب فوري</div>
              </div>
            </div>

          </div>

          {/* Right Visual / Graphic Column (5 cols) */}
          <div className="lg:col-span-5 relative mt-4 lg:mt-0 px-2 sm:px-0">
            <div className="relative mx-auto max-w-xs sm:max-w-sm lg:max-w-none">
              
              {/* Main Featured Book Card Presentation */}
              <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-white/20 bg-gradient-to-tr from-slate-900 to-blue-900 p-2.5 sm:p-3">
                <div className="aspect-[4/5] rounded-2xl overflow-hidden relative">
                  <img
                    src="https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80"
                    alt="أحدث الكتب في مكتبة ريهام"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/30 to-transparent flex flex-col justify-end p-4 sm:p-6 pb-6">
                    <span className="inline-block bg-[#e4007f] text-white font-black text-[11px] sm:text-xs px-2.5 py-1 rounded-lg w-fit mb-1.5 shadow-xs">
                      الأكثر طلباً ومبيعاً
                    </span>
                    <h3 className="text-base sm:text-lg font-bold text-white">العادات الذرية - جيمس كلير</h3>
                    <p className="text-[11px] sm:text-xs text-purple-200 mt-0.5">طبعة فاخرة متوفرة الآن مع شحن سريع</p>
                  </div>
                </div>
              </div>

              {/* Floating Badge 1: Customer Satisfaction */}
              <div className="absolute -top-3 sm:-top-4 -right-1 sm:-right-4 bg-white/95 backdrop-blur-md text-slate-900 p-2 sm:p-3 rounded-2xl shadow-xl border border-white/40 flex items-center gap-2 sm:gap-2.5 animate-pulse-subtle z-20">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-amber-100 flex items-center justify-center text-amber-600 shrink-0">
                  <Star className="w-4 h-4 sm:w-5 sm:h-5 fill-amber-500 text-amber-500" />
                </div>
                <div>
                  <div className="flex items-center gap-1 font-black text-xs sm:text-sm">
                    <span>4.9 / 5.0</span>
                  </div>
                  <div className="text-[10px] sm:text-[11px] text-slate-500">+5,000 قارئ سعيد</div>
                </div>
              </div>

              {/* Floating Badge 2: InstaPay Supported */}
              <div className="absolute -bottom-3 sm:-bottom-5 -left-1 sm:-left-4 bg-slate-900/95 backdrop-blur-md text-white p-2 sm:p-3 rounded-2xl shadow-xl border border-purple-500/40 flex items-center gap-2 sm:gap-2.5 z-20">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-purple-600 flex items-center justify-center font-bold text-xs shrink-0">
                  IP
                </div>
                <div>
                  <div className="text-[11px] sm:text-xs font-bold text-purple-200">دفع سريع ومباشر</div>
                  <div className="text-[11px] sm:text-xs font-bold text-white">عبر InstaPay و WhatsApp</div>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
