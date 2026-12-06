import React from 'react';
import { User, Phone, MapPin, Building, MessageSquare, AlertCircle } from 'lucide-react';
import { STORE_CONFIG } from '../../config/storeConfig';

export const CheckoutForm = ({
  formData,
  onChange,
  errors = {}
}) => {
  const governorates = STORE_CONFIG.shipping.governorateRates;

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 sm:p-7 shadow-xs space-y-5 sm:space-y-6">
      <div className="flex items-center gap-2.5 pb-3 sm:pb-4 border-b border-slate-100">
        <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-blue-50 text-blue-900 flex items-center justify-center font-bold text-xs sm:text-sm shrink-0">
          1
        </div>
        <div>
          <h3 className="font-bold text-sm sm:text-base text-slate-900">بيانات العميل والشحن</h3>
          <p className="text-[11px] sm:text-xs text-slate-500">يرجى كتابة البيانات بدقة لضمان سرعة التوصيل</p>
        </div>
      </div>

      <div className="space-y-4">
        {/* Full Name */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5" htmlFor="fullName">
            الاسم بالكامل <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <input
              type="text"
              id="fullName"
              name="fullName"
              value={formData.fullName}
              onChange={onChange}
              placeholder="مثال: أحمد محمد عبد الله"
              className={`w-full pl-4 pr-10 py-2.5 rounded-xl border text-sm text-slate-800 transition-all focus:outline-none focus:ring-2 ${
                errors.fullName
                  ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20 bg-rose-50/20'
                  : 'border-slate-200 focus:border-blue-800 focus:ring-blue-500/20 bg-slate-50/40 focus:bg-white'
              }`}
            />
            <User className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
          {errors.fullName && (
            <p className="text-[11px] text-rose-600 mt-1 flex items-center gap-1">
              <AlertCircle className="w-3 h-3 shrink-0" />
              <span>{errors.fullName}</span>
            </p>
          )}
        </div>

        {/* Phone & WhatsApp row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Primary Phone */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5" htmlFor="phone">
              رقم الهاتف الأساسي <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={onChange}
                placeholder="01XXXXXXXXX"
                dir="ltr"
                className={`w-full pl-4 pr-10 py-2.5 rounded-xl border text-sm text-slate-800 transition-all focus:outline-none focus:ring-2 text-right ${
                  errors.phone
                    ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20 bg-rose-50/20'
                    : 'border-slate-200 focus:border-blue-800 focus:ring-blue-500/20 bg-slate-50/40 focus:bg-white'
                }`}
              />
              <Phone className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
            {errors.phone && (
              <p className="text-[11px] text-rose-600 mt-1 flex items-center gap-1">
                <AlertCircle className="w-3 h-3 shrink-0" />
                <span>{errors.phone}</span>
              </p>
            )}
          </div>

          {/* WhatsApp Phone */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5" htmlFor="whatsapp">
              رقم الواتساب للتأكيد <span className="text-slate-400 font-normal">(اختياري إن كان مماثلاً)</span>
            </label>
            <div className="relative">
              <input
                type="tel"
                id="whatsapp"
                name="whatsapp"
                value={formData.whatsapp}
                onChange={onChange}
                placeholder="01XXXXXXXXX"
                dir="ltr"
                className="w-full pl-4 pr-10 py-2.5 rounded-xl border border-slate-200 focus:border-blue-800 focus:ring-2 focus:ring-blue-500/20 bg-slate-50/40 focus:bg-white text-sm text-slate-800 text-right transition-all"
              />
              <Phone className="w-4 h-4 text-emerald-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Governorate & City row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Governorate */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5" htmlFor="governorate">
              المحافظة <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <select
                id="governorate"
                name="governorate"
                value={formData.governorate}
                onChange={onChange}
                className="w-full pl-4 pr-10 py-2.5 rounded-xl border border-slate-200 bg-slate-50/40 focus:bg-white focus:border-blue-800 focus:ring-2 focus:ring-blue-500/20 text-sm text-slate-800 cursor-pointer transition-all"
              >
                {governorates.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name} (الشحن: {g.fee} ج.م)
                  </option>
                ))}
              </select>
              <MapPin className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* City / District */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5" htmlFor="city">
              المدينة / المركز / المنطقة <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                type="text"
                id="city"
                name="city"
                value={formData.city}
                onChange={onChange}
                placeholder="مثال: مدينة نصر / الدقي / المنصورة"
                className={`w-full pl-4 pr-10 py-2.5 rounded-xl border text-sm text-slate-800 transition-all focus:outline-none focus:ring-2 ${
                  errors.city
                    ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20 bg-rose-50/20'
                    : 'border-slate-200 focus:border-blue-800 focus:ring-blue-500/20 bg-slate-50/40 focus:bg-white'
                }`}
              />
              <Building className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
            {errors.city && (
              <p className="text-[11px] text-rose-600 mt-1 flex items-center gap-1">
                <AlertCircle className="w-3 h-3 shrink-0" />
                <span>{errors.city}</span>
              </p>
            )}
          </div>
        </div>

        {/* Detailed Address */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5" htmlFor="address">
            العنوان بالتفصيل (اسم الشارع، رقم العمارة، رقم الشقة أو علامة مميزة) <span className="text-rose-500">*</span>
          </label>
          <textarea
            id="address"
            name="address"
            rows="2"
            value={formData.address}
            onChange={onChange}
            placeholder="مثال: شارع التحرير، عمارة 15، الدور الرابع، بجوار مسجد السلام"
            className={`w-full p-3 rounded-xl border text-sm text-slate-800 transition-all focus:outline-none focus:ring-2 resize-none ${
              errors.address
                ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20 bg-rose-50/20'
                : 'border-slate-200 focus:border-blue-800 focus:ring-blue-500/20 bg-slate-50/40 focus:bg-white'
            }`}
          />
          {errors.address && (
            <p className="text-[11px] text-rose-600 mt-1 flex items-center gap-1">
              <AlertCircle className="w-3 h-3 shrink-0" />
              <span>{errors.address}</span>
            </p>
          )}
        </div>

        {/* Additional Notes */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5" htmlFor="notes">
            ملاحظات إضافية للتوصيل <span className="text-slate-400 font-normal">(اختياري)</span>
          </label>
          <div className="relative">
            <input
              type="text"
              id="notes"
              name="notes"
              value={formData.notes}
              onChange={onChange}
              placeholder="مثال: يرجى التوصيل بعد الساعة 3 عصراً"
              className="w-full pl-4 pr-10 py-2.5 rounded-xl border border-slate-200 bg-slate-50/40 focus:bg-white focus:border-blue-800 focus:ring-2 focus:ring-blue-500/20 text-sm text-slate-800 transition-all"
            />
            <MessageSquare className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>
    </div>
  );
};
