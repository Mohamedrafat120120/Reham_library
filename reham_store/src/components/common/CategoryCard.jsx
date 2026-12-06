import React from 'react';
import { Link } from 'react-router-dom';
import {
  PenLine,
  FileText,
  Ruler,
  Backpack,
  Palette,
  Briefcase,
  Printer,
  PartyPopper,
  Moon,
  BookOpen,
  Sparkles,
  ArrowLeft,
  ChevronLeft
} from 'lucide-react';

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
  BookOpen,
  Sparkles
};

export const CategoryCard = ({ category }) => {
  const IconComponent = ICON_MAP[category.icon] || Sparkles;

  return (
    <Link
      to={`/books?category=${category.id}`}
      className="group relative flex flex-col justify-between p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/80 hover:border-[#e4007f]/50 hover:shadow-xl hover:shadow-[#2d126b]/5 transition-all duration-300 overflow-hidden"
    >
      {/* Decorative Top-Corner Background Glow */}
      <div className="absolute top-0 right-0 w-24 sm:w-28 h-24 sm:h-28 bg-gradient-to-bl from-purple-100/40 via-pink-50/20 to-transparent rounded-bl-full pointer-events-none group-hover:scale-130 transition-transform duration-500 ease-out" />

      <div>
        {/* Top Header: Icon & Badge */}
        <div className="flex items-start justify-between gap-2.5 mb-3 sm:mb-4 relative z-10">
          {/* Icon Badge */}
          <div
            className={`w-11 h-11 sm:w-13 sm:h-13 rounded-2xl flex items-center justify-center shrink-0 ${category.bgColor || 'bg-purple-50'} ${category.textColor || 'text-[#2d126b]'} group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-300 shadow-xs border border-white/60`}
          >
            <IconComponent className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>

          {/* Badge & Count */}
          <div className="flex flex-col items-end gap-1">
            {category.badge && (
              <span className="text-[9.5px] sm:text-[10px] font-black tracking-tight text-[#e4007f] bg-pink-50 border border-pink-100/80 px-2 py-0.5 rounded-full shadow-2xs">
                {category.badge}
              </span>
            )}
            <span className="text-[10px] sm:text-[11px] font-bold text-slate-500 bg-slate-100/80 px-2 py-0.5 rounded-md">
              {typeof category.count === 'number' ? `${category.count} صنف` : category.count}
            </span>
          </div>
        </div>

        {/* Category Names */}
        <div className="relative z-10 space-y-1 mb-2.5">
          <h3 className="font-black text-base text-slate-900 group-hover:text-[#2d126b] transition-colors leading-snug">
            {category.name}
          </h3>
          {category.nameEn && (
            <p className="text-[11px] font-medium text-slate-400 font-sans tracking-wide">
              {category.nameEn}
            </p>
          )}
        </div>

        {/* Description */}
        <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mb-3 relative z-10">
          {category.description}
        </p>

        {/* Subcategories preview tags */}
        {category.subcategories && category.subcategories.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-100 relative z-10">
            {category.subcategories.slice(0, 3).map((sub, idx) => (
              <span
                key={idx}
                className="text-[10.5px] font-medium text-slate-600 bg-slate-50 hover:bg-purple-50 hover:text-[#2d126b] px-2 py-0.5 rounded-md border border-slate-100 transition-colors"
              >
                {sub}
              </span>
            ))}
            {category.subcategories.length > 3 && (
              <span className="text-[10px] font-bold text-purple-600 bg-purple-50 px-1.5 py-0.5 rounded-md">
                +{category.subcategories.length - 3} المزيد
              </span>
            )}
          </div>
        )}
      </div>

      {/* Card Action Link */}
      <div className="mt-4 pt-3 border-t border-slate-100/80 flex items-center justify-between text-xs font-bold text-[#2d126b] group-hover:text-[#e4007f] transition-colors relative z-10">
        <span>تصفح منتجات القسم</span>
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1.5 transition-transform duration-300" />
      </div>
    </Link>
  );
};
