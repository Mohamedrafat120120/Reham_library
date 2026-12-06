import React from 'react';
import { Link } from 'react-router-dom';
import { BookX, Home, ShoppingBag } from 'lucide-react';

export const NotFoundPage = () => {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center p-4 sm:p-8 text-center bg-slate-50">
      <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl sm:rounded-3xl bg-blue-50 text-blue-900 flex items-center justify-center mb-5 sm:mb-6 shadow-inner">
        <BookX className="w-8 h-8 sm:w-10 sm:h-10" />
      </div>

      <span className="text-4xl sm:text-6xl font-black text-blue-950 font-mono mb-2">404</span>
      <h1 className="text-lg sm:text-2xl font-black text-slate-900 mb-2 sm:mb-3">
        عذراً، الصفحة التي تبحث عنها غير موجودة
      </h1>
      <p className="text-xs sm:text-sm text-slate-500 max-w-md mb-6 sm:mb-8 leading-relaxed">
        ربما تم نقل الصفحة أو كتابة الرابط بشكل خاطئ. يمكنك الرجوع إلى الصفحة الرئيسية أو تصفح كتالوج الكتب.
      </p>

      <div className="w-full sm:w-auto flex flex-col sm:flex-row items-center justify-center gap-3">
        <Link
          to="/"
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-blue-900 hover:bg-blue-800 text-white font-bold text-xs sm:text-sm shadow-md transition-all active:scale-95"
        >
          <Home className="w-4 h-4" />
          <span>الصفحة الرئيسية</span>
        </Link>

        <Link
          to="/books"
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-800 font-bold text-xs sm:text-sm transition-all"
        >
          <ShoppingBag className="w-4 h-4" />
          <span>تصفح جميع الكتب</span>
        </Link>
      </div>
    </div>
  );
};
