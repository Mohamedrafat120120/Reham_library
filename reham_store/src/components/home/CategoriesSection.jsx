import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Layers, ArrowLeft, Sparkles, MessageCircle, Printer, CheckCircle2 } from 'lucide-react';
import { CATEGORIES, CATEGORY_GROUPS } from '../../data/categoriesData';
import { CategoryCard } from '../common/CategoryCard';
import { STORE_CONFIG } from '../../config/storeConfig';

export const CategoriesSection = () => {
  const [selectedGroup, setSelectedGroup] = useState('all');

  const displayedCategories = selectedGroup === 'all'
    ? CATEGORIES
    : CATEGORIES.filter((cat) => cat.group === selectedGroup);

  return (
    <section id="categories" className="py-16 sm:py-24 bg-gradient-to-b from-slate-50 via-purple-50/20 to-white relative overflow-hidden">
      {/* Decorative Background Elements */}
      <div className="absolute top-10 right-0 w-80 h-80 bg-purple-200/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 left-0 w-80 h-80 bg-pink-200/20 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#e4007f] bg-pink-50 border border-pink-100 px-3.5 py-1.5 rounded-full shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-[#e4007f]" />
              <span>أقسام متكاملة لكل احتياجاتك</span>
            </div>
            
            <h2 className="text-2xl sm:text-4xl font-black text-slate-900 leading-tight">
              تصفح أقسام الأدوات المكتبية والمدرسية
            </h2>
            
            <p className="text-sm text-slate-500 max-w-2xl leading-relaxed">
              من أقلام الكتابة والأوراق والكشاكيل، إلى الشنط المدرسية، خامات الرسم، خدمات الطباعة الفورية، هدايا الحفلات، وزينة رمضان… كل ما تبحث عنه في مكان واحد.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              to="/categories"
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-white bg-[#2d126b] hover:bg-[#3d198f] px-4 py-2.5 sm:px-5 sm:py-3 rounded-xl shadow-xs transition-all duration-200 group"
            >
              <span>دليل جميع الأقسام</span>
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            </Link>
            <Link
              to="/books"
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-700 hover:text-[#2d126b] bg-white hover:bg-purple-50/50 px-4 py-2.5 sm:px-5 sm:py-3 rounded-xl border border-slate-200/80 shadow-xs transition-all duration-200"
            >
              <span>تصفح المنتجات</span>
            </Link>
          </div>
        </div>

        {/* Interactive Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-0">
          {CATEGORY_GROUPS.map((grp) => {
            const isActive = selectedGroup === grp.id;
            return (
              <button
                key={grp.id}
                type="button"
                onClick={() => setSelectedGroup(grp.id)}
                className={`px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all duration-200 shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-[#2d126b] text-white shadow-md shadow-[#2d126b]/15 scale-102'
                    : 'bg-white hover:bg-slate-100 text-slate-600 border border-slate-200/70'
                }`}
              >
                {grp.name}
              </button>
            );
          })}
        </div>

        {/* Categories Grid (10 Cards) */}
        <div className="grid grid-cols-1 min-[480px]:grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5 sm:gap-5 animate-fade-in">
          {displayedCategories.map((cat) => (
            <CategoryCard key={cat.id} category={cat} />
          ))}
        </div>

        {/* Quick Service Banner: School Supply Lists & Printing */}
        <div className="mt-12 bg-gradient-to-r from-[#17063d] via-[#2d126b] to-[#17063d] rounded-3xl p-5 sm:p-8 text-white border border-purple-500/30 shadow-xl flex flex-col lg:flex-row items-center justify-between gap-5 sm:gap-6">
          <div className="space-y-2 text-center lg:text-right max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-[#e4007f]/20 text-pink-300 border border-[#e4007f]/30 px-3 py-1 rounded-full text-xs font-bold">
              <Printer className="w-3.5 h-3.5 text-[#ff4ca5]" />
              <span>خدمة طلب القوائم المدرسية والطباعة الفورية</span>
            </div>
            <h3 className="text-base sm:text-xl md:text-2xl font-black text-white">
              هل لديك قائمة أدوات مدرسية أو ملفات تحتاج طباعتها فوراً؟
            </h3>
            <p className="text-xs sm:text-sm text-purple-200/90 leading-relaxed">
              أرسل قائمتك المدرسية أو مستنداتك بصيغة PDF عبر واتساب، وسيقوم فريق مكتبة ريهام بتجهيزها وتغليفها وشحنها حتى باب منزلك.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto shrink-0">
            <a
              href={`https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent('مرحباً مكتبة ريهام، أود إرسال قائمة أدوات مدرسية / ملفات للطباعة والتجهيز')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm shadow-md transition-all active:scale-95"
            >
              <MessageCircle className="w-4 h-4" />
              <span>أرسل قائمتك عبر واتساب</span>
            </a>

            <Link
              to="/books?category=printing_services"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs sm:text-sm border border-white/20 transition-all active:scale-95"
            >
              <span>تفاصيل خدمات الطباعة</span>
            </Link>
          </div>
        </div>

      </div>
    </section>
  );
};
