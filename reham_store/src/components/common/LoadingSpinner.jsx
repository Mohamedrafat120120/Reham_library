import React from 'react';
import { Loader2 } from 'lucide-react';

export const LoadingSpinner = ({ text = 'جاري التحميل...', fullPage = false }) => {
  if (fullPage) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center p-8 gap-3">
        <Loader2 className="w-10 h-10 text-blue-800 animate-spin" />
        <p className="text-sm font-semibold text-slate-600">{text}</p>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center p-6 gap-2 text-slate-600">
      <Loader2 className="w-6 h-6 text-blue-800 animate-spin" />
      <span className="text-sm font-medium">{text}</span>
    </div>
  );
};

export const BookCardSkeleton = () => {
  return (
    <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 overflow-hidden animate-pulse flex flex-col h-full shadow-[0_2px_12px_-4px_rgba(45,18,107,0.06)]">
      <div className="aspect-[3/4] w-full bg-slate-200/80 relative" />
      <div className="p-3.5 sm:p-4 space-y-3 flex flex-col flex-grow justify-between">
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="h-4 bg-slate-200 rounded-md w-1/3" />
            <div className="h-4 bg-slate-200 rounded-md w-12" />
          </div>
          <div className="space-y-1.5 pt-1">
            <div className="h-4 bg-slate-200 rounded w-full" />
            <div className="h-4 bg-slate-200 rounded w-2/3" />
          </div>
          <div className="h-3 bg-slate-200 rounded w-1/2" />
        </div>
        <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between">
          <div className="h-6 bg-slate-200 rounded w-1/3" />
          <div className="h-8 bg-slate-200 rounded-xl w-24" />
        </div>
      </div>
    </div>
  );
};
