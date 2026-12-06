import React from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Award,
  Users,
  Sparkles,
  ShieldCheck,
  Heart,
  ArrowLeft,
  Truck,
  CheckCircle2
} from 'lucide-react';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { STORE_CONFIG } from '../config/storeConfig';

export const AboutPage = () => {
  return (
    <div className="min-h-screen bg-slate-50 py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* Breadcrumbs */}
        <Breadcrumbs items={[{ label: 'من نحن' }]} />

        {/* Hero About Banner */}
        <div className="bg-gradient-to-br from-[#17063d] via-[#2d126b] to-[#12042f] text-white rounded-2xl sm:rounded-3xl p-5 sm:p-10 lg:p-14 shadow-xl relative overflow-hidden">
          <div className="max-w-3xl space-y-3 sm:space-y-4 relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#e4007f]/20 text-pink-300 text-xs font-bold border border-[#e4007f]/30">
              <Sparkles className="w-3.5 h-3.5 text-[#ff5cae]" />
              <span>قصتنا وهويتنا</span>
            </div>

            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black text-white leading-tight">
              نصنع جسراً بين القارئ وشغف المعرفة في <span className="text-[#ff5cae]">{STORE_CONFIG.storeName}</span>
            </h1>

            <p className="text-purple-100/90 text-xs sm:text-base leading-relaxed">
              تأسست مكتبة ريهام لتكون الوجهة الأكثر ثقة وسهولة لاقتناء الأدوات المكتبية، المدرسية، الهدايا، لعب الأطفال، وأقوى الكتب والمراجع في مصر بأعلى جودة وأفضل الأسعار.
            </p>
          </div>
        </div>

        {/* Core Values / Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 space-y-3 shadow-xs">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-900 flex items-center justify-center font-bold">
              <Award className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-lg text-slate-900">أصالة المطبوعات وجودة الورق</h3>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              نحرص على توفير النسخ الأصلية المعتمدة فقط بالتعاون المباشر مع أكبر دور النشر العربية والمصرية.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 space-y-3 shadow-xs">
            <div className="w-12 h-12 rounded-xl bg-pink-50 text-[#e4007f] flex items-center justify-center font-bold">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-lg text-slate-900">خدمة عملاء إنسانية وسريعة</h3>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              نوفر دعماً مباشراً وتواصلاً شخصياً عبر تطبيق واتساب للإجابة عن أسئلتكم وترشيح الكتب المناسبة.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 space-y-3 shadow-xs">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              <Truck className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-lg text-slate-900">شحن آمن وتغليف ممتاز</h3>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              تغليف محكم يحمي كتبك طوال رحلة الشحن حتى تصل إليك بحالتها المثالية كالجديدة تماماً.
            </p>
          </div>
        </div>

        {/* CTA to Catalog */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-8 sm:p-12 text-center space-y-6 shadow-xs max-w-3xl mx-auto">
          <Heart className="w-12 h-12 text-rose-500 mx-auto fill-rose-500/20" />
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
            مستعد لاختيار كتابك القادم؟
          </h2>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            تصفح مكتبتنا المتنوعة واطلب الآن لتصلك شحنتك خلال أيام معدودة.
          </p>
          <Link
            to="/books"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-blue-900 hover:bg-blue-800 text-white font-bold text-sm shadow-md"
          >
            <span>تصفح الكتالوج</span>
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </div>

      </div>
    </div>
  );
};
