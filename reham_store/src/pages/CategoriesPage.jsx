import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Layers,
  Search,
  Sparkles,
  ArrowLeft,
  Printer,
  MessageCircle,
  RotateCcw,
  BookOpen,
  CheckCircle2
} from 'lucide-react';
import { CATEGORIES, CATEGORY_GROUPS } from '../data/categoriesData';
import { CategoryCard } from '../components/common/CategoryCard';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { STORE_CONFIG } from '../config/storeConfig';
import { useLanguage } from '../contexts/LanguageContext';

export const CategoriesPage = () => {
  const { t } = useLanguage();
  const [selectedGroup, setSelectedGroup] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Filter categories by group and search query
  const filteredCategories = useMemo(() => {
    let result = selectedGroup === 'all'
      ? CATEGORIES
      : CATEGORIES.filter((cat) => cat.group === selectedGroup);

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      result = result.filter(
        (cat) =>
          cat.name.toLowerCase().includes(q) ||
          (cat.nameEn && cat.nameEn.toLowerCase().includes(q)) ||
          (cat.description && cat.description.toLowerCase().includes(q)) ||
          (cat.subcategories && cat.subcategories.some((sub) => sub.toLowerCase().includes(q)))
      );
    }

    return result;
  }, [selectedGroup, searchQuery]);

  const handleResetFilters = () => {
    setSelectedGroup('all');
    setSearchQuery('');
  };

  return (
    <div className="min-h-screen bg-slate-50 py-6 sm:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Breadcrumbs Navigation */}
        <Breadcrumbs
          items={[
            { label: t.home || 'الرئيسية', href: '/' },
            { label: t.categories || 'الأقسام والتصنيفات' }
          ]}
        />

        {/* Page Hero Header Banner */}
        <div className="relative rounded-3xl bg-gradient-to-r from-[#17063d] via-[#2d126b] to-[#17063d] text-white p-6 sm:p-10 lg:p-12 overflow-hidden shadow-xl border border-purple-500/20">
          {/* Decorative Background Glows */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-[#e4007f]/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-purple-400/20 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-pink-200 text-xs sm:text-sm font-semibold shadow-inner">
              <Sparkles className="w-4 h-4 text-[#ff4ca5]" />
              <span>دليل الأقسام والتصنيفات الشاملة (10 أقسام متخصصة)</span>
            </div>

            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black leading-tight tracking-tight text-white">
              أقسام الأدوات المكتبية والمدرسية والخدمات
            </h1>

            <p className="text-purple-100/90 text-xs sm:text-base leading-relaxed">
              استكشف تشكيلتنا الشاملة من أدوات الكتابة، الكشاكيل والأوراق، مستلزمات المدارس، شنط ومقالم، خامات الفنون والتلوين، أدوات المكاتب، خدمات الطباعة الفورية، هدايا الحفلات، زينة رمضان، والكتب التعليمية.
            </p>

            {/* Quick Actions */}
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <Link
                to="/books"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#e4007f] hover:bg-[#cc0072] text-white text-xs sm:text-sm font-bold shadow-md transition-all active:scale-95"
              >
                <span>تصفح جميع المنتجات المتاحة</span>
                <ArrowLeft className="w-4 h-4" />
              </Link>

              <a
                href={`https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent('مرحباً مكتبة ريهام، أود الاستفسار عن أقسام المتجر وتوفر المنتجات')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm font-bold border border-white/20 backdrop-blur-md transition-all"
              >
                <MessageCircle className="w-4 h-4 text-emerald-400" />
                <span>طلب واستفسار عبر واتساب</span>
              </a>
            </div>
          </div>
        </div>

        {/* Filter & Search Bar Row */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Interactive Category Group Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
            {CATEGORY_GROUPS.map((grp) => {
              const isActive = selectedGroup === grp.id;
              return (
                <button
                  key={grp.id}
                  type="button"
                  onClick={() => setSelectedGroup(grp.id)}
                  className={`px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#2d126b] text-white shadow-md shadow-[#2d126b]/15 scale-102'
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200/70'
                  }`}
                >
                  {grp.name}
                </button>
              );
            })}
          </div>

          {/* Search Within Categories */}
          <div className="relative w-full md:w-72 shrink-0">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث باسم القسم أو الصنف..."
              className="w-full pl-9 pr-10 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-[#2d126b] focus:ring-2 focus:ring-[#2d126b]/20 transition-all outline-none"
            />
            <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="w-5 h-5 rounded-full bg-slate-200 hover:bg-slate-300 text-slate-600 flex items-center justify-center absolute left-3 top-1/2 -translate-y-1/2 text-xs"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Results Counter & Reset Chip */}
        {(selectedGroup !== 'all' || searchQuery) && (
          <div className="flex items-center justify-between text-xs text-slate-500 bg-purple-50/60 p-3 rounded-xl border border-purple-100">
            <span>
              عرض <strong>{filteredCategories.length}</strong> من أصل {CATEGORIES.length} أقسام
            </span>
            <button
              type="button"
              onClick={handleResetFilters}
              className="flex items-center gap-1 font-bold text-[#e4007f] hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>إعادة ضبط الفلاتر</span>
            </button>
          </div>
        )}

        {/* Categories Grid (10 Store Categories) */}
        {filteredCategories.length > 0 ? (
          <div className="grid grid-cols-1 min-[480px]:grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-5 animate-fade-in">
            {filteredCategories.map((cat) => (
              <CategoryCard key={cat.id} category={cat} />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200/80 text-center space-y-4 shadow-xs">
            <div className="w-14 h-14 rounded-2xl bg-purple-50 text-[#2d126b] flex items-center justify-center mx-auto mb-2 border border-purple-100">
              <Layers className="w-7 h-7" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">
              لم نتمكن من العثور على قسم يطابق "{searchQuery}"
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
              جرب البحث باسم قسم آخر كـ "أقلام"، "كشاكيل"، "فنون"، أو "طباعة"، أو قم بإعادة ضبط البحث.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2d126b] text-white text-xs font-bold shadow-xs hover:bg-[#3d198f] transition-all cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>عرض جميع الأقسام (10)</span>
            </button>
          </div>
        )}

        {/* Quick Service Banner: School Supply Lists & Printing */}
        <div className="bg-gradient-to-r from-[#17063d] via-[#2d126b] to-[#17063d] rounded-3xl p-6 sm:p-8 text-white border border-purple-500/30 shadow-xl flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center lg:text-right max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-[#e4007f]/20 text-pink-300 border border-[#e4007f]/30 px-3 py-1 rounded-full text-xs font-bold">
              <Printer className="w-3.5 h-3.5 text-[#ff4ca5]" />
              <span>خدمة طلب القوائم المدرسية والطباعة الفورية</span>
            </div>
            <h3 className="text-base sm:text-xl md:text-2xl font-black text-white">
              هل تبحث عن صنف معين أو لديك قائمة مدرسية كاملة؟
            </h3>
            <p className="text-xs sm:text-sm text-purple-200/90 leading-relaxed">
              فريق مكتبة ريهام جاهز لتجهيز طلبك وتغليفه بالكامل مع شحن فوري ودفع سهل عبر إنستاباي. أرسل استفسارك أو قائمتك مباشرة وسنرد عليك فوراً.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto shrink-0">
            <a
              href={`https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent('مرحباً مكتبة ريهام، أود إرسال استفسار بخصوص قائمة أدوات مدرسية ومكتبية')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm shadow-md transition-all active:scale-95"
            >
              <MessageCircle className="w-4 h-4" />
              <span>تواصل معنا عبر واتساب</span>
            </a>
            <Link
              to="/books"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs sm:text-sm border border-white/20 backdrop-blur-md transition-all"
            >
              <BookOpen className="w-4 h-4" />
              <span>كتالوج المنتجات</span>
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
};
