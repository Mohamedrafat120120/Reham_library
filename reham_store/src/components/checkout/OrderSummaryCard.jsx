import React from 'react';
import { ShoppingBag, Truck, ShieldCheck } from 'lucide-react';
import { formatPrice } from '../../utils/formatters';
import { STORE_CONFIG } from '../../config/storeConfig';

export const OrderSummaryCard = ({
  items = [],
  subtotal = 0,
  shippingFee = 0,
  total = 0,
  governorateName = ''
}) => {
  const isFreeShipping = subtotal >= STORE_CONFIG.shipping.freeShippingThreshold;

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 sm:p-6 shadow-xs space-y-5 sm:space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
          <ShoppingBag className="w-5 h-5 text-blue-900" />
          <span>ملخص الطلب ({items.reduce((s, i) => s + i.quantity, 0)} كتاب)</span>
        </h3>
      </div>

      {/* Items list */}
      <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
        {items.map((item) => (
          <div key={item.id} className="flex items-center gap-3 text-xs">
            <img
              src={item.cover}
              alt={item.title}
              className="w-11 h-14 object-cover rounded-lg shadow-xs shrink-0"
            />
            <div className="flex-1 min-w-0">
              <h4 className="font-bold text-slate-800 line-clamp-1">{item.title}</h4>
              <div className="text-slate-500 mt-0.5">
                <span>{item.quantity} × </span>
                <span className="font-semibold text-slate-700">{formatPrice(item.price)}</span>
              </div>
            </div>
            <div className="font-bold text-slate-900 text-sm font-mono shrink-0">
              {formatPrice(item.price * item.quantity)}
            </div>
          </div>
        ))}
      </div>

      {/* Pricing Breakdown */}
      <div className="pt-4 border-t border-slate-100 space-y-2.5 text-xs sm:text-sm">
        <div className="flex items-center justify-between text-slate-600">
          <span>المجموع الفرعي:</span>
          <span className="font-bold text-slate-900 font-mono">{formatPrice(subtotal)}</span>
        </div>

        <div className="flex items-center justify-between text-slate-600">
          <span className="flex items-center gap-1">
            <Truck className="w-4 h-4 text-slate-400" />
            <span>الشحن ({governorateName || 'المحافظة'}):</span>
          </span>
          {isFreeShipping ? (
            <span className="font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
              مجاني
            </span>
          ) : (
            <span className="font-bold text-slate-900 font-mono">{formatPrice(shippingFee)}</span>
          )}
        </div>

        {/* Total Highlight */}
        <div className="pt-3 border-t border-slate-200 flex items-baseline justify-between text-base sm:text-lg font-black text-slate-950">
          <span>الإجمالي النهائي:</span>
          <span className="text-xl sm:text-2xl text-blue-950 font-mono">
            {formatPrice(total)}
          </span>
        </div>
      </div>

      <div className="bg-slate-50 p-3 rounded-xl text-[11px] text-slate-500 flex items-center gap-2">
        <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
        <span>يتم تأكيد الطلب فور تحويل المبلغ عبر InstaPay وإرسال الإشعار.</span>
      </div>
    </div>
  );
};
