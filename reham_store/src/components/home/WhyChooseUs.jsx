import React from 'react';
import { BookCheck, BadgePercent, Zap, Headphones } from 'lucide-react';
import { STORE_CONFIG } from '../../config/storeConfig';

const ICON_MAP = {
  BookCheck,
  BadgePercent,
  Zap,
  Headphones
};

export const WhyChooseUs = () => {
  return (
    <section className="py-16 sm:py-20 bg-slate-50 border-t border-slate-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 bg-blue-100/70 px-3 py-1 rounded-full">
            <span>تجربة تسوق موثوقة</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900">
            لماذا تختار {STORE_CONFIG.storeName}؟
          </h2>
          <p className="text-sm text-slate-500">
            نلتزم بتقديم تجربة اقتناء كتب استثنائية وسلسة تضمن لك أعلى جودة وأسرع خدمة.
          </p>
        </div>

        {/* 4 Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {STORE_CONFIG.features.map((feature, idx) => {
            const IconComponent = ICON_MAP[feature.icon] || BookCheck;
            return (
              <div
                key={feature.id || idx}
                className="flex flex-col items-center text-center p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/80 shadow-xs hover:shadow-md hover:border-blue-200 transition-all duration-300 group"
              >
                <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-900 group-hover:bg-blue-900 group-hover:text-[#e4007f] flex items-center justify-center mb-4 transition-colors duration-300 shadow-xs">
                  <IconComponent className="w-7 h-7" />
                </div>

                <h3 className="font-bold text-base text-slate-900 mb-2 group-hover:text-blue-900 transition-colors">
                  {feature.title}
                </h3>

                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                  {feature.desc}
                </p>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
