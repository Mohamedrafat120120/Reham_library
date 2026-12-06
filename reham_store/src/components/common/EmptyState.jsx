import React from 'react';
import { Link } from 'react-router-dom';
import { BookX, ShoppingBag, Search, RefreshCw } from 'lucide-react';

export const EmptyState = ({
  icon: CustomIcon,
  title = 'لا توجد نتائج',
  description = 'لم نتمكن من العثور على ما تبحث عنه.',
  actionText = 'تصفح جميع الكتب',
  actionLink = '/books',
  onActionClick
}) => {
  const IconComponent = CustomIcon || BookX;

  return (
    <div className="flex flex-col items-center justify-center text-center p-5 sm:p-12 rounded-2xl bg-white border border-slate-200/80 my-4 sm:my-6 shadow-xs max-w-lg mx-auto">
      <div className="w-14 h-14 sm:w-20 sm:h-20 rounded-2xl bg-blue-50 text-blue-800 flex items-center justify-center mb-3 sm:mb-4">
        <IconComponent className="w-7 h-7 sm:w-10 sm:h-10" />
      </div>

      <h3 className="text-base sm:text-xl font-bold text-slate-900 mb-1.5 sm:mb-2">
        {title}
      </h3>
      <p className="text-xs sm:text-sm text-slate-500 max-w-sm mb-5 sm:mb-6 leading-relaxed">
        {description}
      </p>

      {actionText && (
        actionLink ? (
          <Link
            to={actionLink}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-blue-900 hover:bg-blue-800 text-white text-xs sm:text-sm font-bold shadow-md shadow-blue-900/10 transition-all active:scale-95"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>{actionText}</span>
          </Link>
        ) : (
          <button
            type="button"
            onClick={onActionClick}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-blue-900 hover:bg-blue-800 text-white text-xs sm:text-sm font-bold shadow-md shadow-blue-900/10 transition-all active:scale-95"
          >
            <RefreshCw className="w-4 h-4" />
            <span>{actionText}</span>
          </button>
        )
      )}
    </div>
  );
};
