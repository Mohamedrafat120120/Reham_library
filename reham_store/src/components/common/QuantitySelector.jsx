import React from 'react';
import { Minus, Plus } from 'lucide-react';

export const QuantitySelector = ({
  quantity = 1,
  min = 1,
  max = 99,
  onChange,
  size = 'md',
  disabled = false
}) => {
  const handleDecrement = () => {
    if (quantity > min && !disabled) {
      onChange(quantity - 1);
    }
  };

  const handleIncrement = () => {
    if (quantity < max && !disabled) {
      onChange(quantity + 1);
    }
  };

  const sizeClasses = {
    sm: {
      btn: 'w-7 h-7 text-xs',
      input: 'w-8 text-xs',
      container: 'h-7'
    },
    md: {
      btn: 'w-9 h-9 text-sm',
      input: 'w-10 text-sm',
      container: 'h-9'
    },
    lg: {
      btn: 'w-11 h-11 text-base',
      input: 'w-14 text-base font-bold',
      container: 'h-11'
    }
  }[size] || {
    btn: 'w-9 h-9 text-sm',
    input: 'w-10 text-sm',
    container: 'h-9'
  };

  return (
    <div className={`inline-flex shrink-0 items-center rounded-xl border border-slate-200 bg-white p-0.5 shadow-xs ${sizeClasses.container}`}>
      <button
        type="button"
        onClick={handleDecrement}
        disabled={quantity <= min || disabled}
        className={`flex items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 active:scale-95 transition-all disabled:opacity-40 disabled:hover:bg-transparent ${sizeClasses.btn}`}
        aria-label="تقليل الكمية"
      >
        <Minus className="w-3.5 h-3.5" />
      </button>

      <span className={`text-center font-bold text-slate-800 select-none ${sizeClasses.input}`}>
        {quantity}
      </span>

      <button
        type="button"
        onClick={handleIncrement}
        disabled={quantity >= max || disabled}
        className={`flex items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 active:scale-95 transition-all disabled:opacity-40 disabled:hover:bg-transparent ${sizeClasses.btn}`}
        aria-label="زيادة الكمية"
      >
        <Plus className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
