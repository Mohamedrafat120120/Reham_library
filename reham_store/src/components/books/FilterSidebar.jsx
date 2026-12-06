import React from 'react';
import {
  X,
  Filter,
  RotateCcw,
  Check,
  Layers,
  PenLine,
  FileText,
  Ruler,
  Backpack,
  Palette,
  Briefcase,
  Printer,
  PartyPopper,
  Moon,
  BookOpen
} from 'lucide-react';
import { CATEGORIES } from '../../data/categoriesData';
import { formatPrice } from '../../utils/formatters';

const ICON_MAP = {
  PenLine,
  FileText,
  Ruler,
  Backpack,
  Palette,
  Briefcase,
  Printer,
  PartyPopper,
  Moon,
  BookOpen
};

export const FilterSidebar = ({
  selectedCategory,
  onCategoryChange,
  priceRange,
  onPriceChange,
  inStockOnly,
  onInStockChange,
  onResetFilters,
  totalResults,
  isMobileOpen,
  onMobileClose
}) => {
  const content = (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2 font-bold text-base text-slate-900">
          <Filter className="w-4 h-4 text-[#2d126b]" />
          <span>تصفية الأقسام</span>
        </div>

        <button
          type="button"
          onClick={onResetFilters}
          className="flex items-center gap-1 text-xs text-slate-500 hover:text-[#e4007f] font-medium transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>إعادة ضبط</span>
        </button>
      </div>

      {/* Categories Filter */}
      <div className="space-y-3">
        <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
          الأقسام والتصنيفات (10)
        </h4>
        <div className="space-y-1 max-h-[420px] overflow-y-auto pr-1">
          {/* All category option */}
          <button
            type="button"
            onClick={() => onCategoryChange('all')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-[#2d126b] text-white shadow-xs'
                : 'text-slate-600 hover:bg-purple-50/60 hover:text-[#2d126b]'
            }`}
          >
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4" />
              <span>جميع الأقسام</span>
            </div>
            {selectedCategory === 'all' && <Check className="w-3.5 h-3.5 text-[#ff5cae]" />}
          </button>

          {/* Individual 10 categories */}
          {CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            const CatIcon = ICON_MAP[cat.icon] || BookOpen;

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onCategoryChange(cat.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#2d126b] text-white shadow-xs font-bold'
                    : 'text-slate-600 hover:bg-purple-50/60 hover:text-[#2d126b]'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <CatIcon className={`w-4 h-4 shrink-0 ${isSelected ? 'text-pink-300' : 'text-slate-400'}`} />
                  <span className="truncate">{cat.name}</span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-md font-mono ${
                      isSelected
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {typeof cat.count === 'number' ? cat.count : 'خدمة'}
                  </span>
                  {isSelected && <Check className="w-3.5 h-3.5 text-[#ff5cae]" />}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Range Filter */}
      <div className="space-y-3 pt-4 border-t border-slate-100">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            أقصى سعر للمنتج
          </h4>
          <span className="text-xs font-black text-[#2d126b] font-mono">
            {formatPrice(priceRange)}
          </span>
        </div>

        <input
          type="range"
          min="10"
          max="700"
          step="10"
          value={priceRange}
          onChange={(e) => onPriceChange(Number(e.target.value))}
          className="w-full accent-[#2d126b] cursor-pointer"
        />

        <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono" dir="ltr">
          <span>10 ج.م</span>
          <span>700 ج.م</span>
        </div>
      </div>

      {/* In Stock Toggle */}
      <div className="pt-4 border-t border-slate-100">
        <label className="flex items-center justify-between cursor-pointer group">
          <span className="text-xs font-bold text-slate-800 group-hover:text-[#2d126b] transition-colors">
            المنتجات المتوفرة بالمخزون فقط
          </span>
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => onInStockChange(e.target.checked)}
            className="w-4 h-4 rounded border-slate-300 text-[#2d126b] focus:ring-[#e4007f] accent-[#2d126b] cursor-pointer"
          />
        </label>
      </div>

      {/* Live Results Counter Badge */}
      <div className="p-3 bg-purple-50/60 border border-purple-100 rounded-xl text-center">
        <span className="text-xs text-purple-900 font-bold">
          النتائج المطابقة: <strong className="text-[#e4007f] font-mono">{totalResults}</strong> منتج
        </span>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar (sticky) */}
      <aside className="hidden lg:block w-72 shrink-0 sticky top-28 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
        {content}
      </aside>

      {/* Mobile Drawer */}
      {isMobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs animate-fade-in"
            onClick={onMobileClose}
          />

          {/* Drawer Panel */}
          <div className="relative w-[85%] max-w-sm bg-white h-full shadow-2xl p-4 sm:p-6 pb-28 overflow-y-auto animate-fade-in z-10 border-l border-slate-100">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
              <span className="font-black text-sm sm:text-base text-slate-900">خيارات التصفية</span>
              <button
                type="button"
                onClick={onMobileClose}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
                aria-label="إغلاق التصفية"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {content}

            <div className="mt-6 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={onMobileClose}
                className="w-full py-3 rounded-xl bg-[#2d126b] hover:bg-[#3f169f] text-white font-bold text-xs sm:text-sm shadow-md transition-colors cursor-pointer"
              >
                تطبيق الفلاتر ({totalResults} نتيجة)
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
