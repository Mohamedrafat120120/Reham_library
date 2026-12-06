import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  Trash2,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  Tag,
  Truck,
  CheckCircle2,
  Sparkles
} from 'lucide-react';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { QuantitySelector } from '../components/common/QuantitySelector';
import { EmptyState } from '../components/common/EmptyState';
import { InstaPayBox } from '../components/common/InstaPayBox';
import { useCart } from '../contexts/CartContext';
import { useToast } from '../contexts/ToastContext';
import { formatPrice } from '../utils/formatters';
import { STORE_CONFIG } from '../config/storeConfig';

export const CartPage = () => {
  const navigate = useNavigate();
  const {
    cart,
    updateQuantity,
    removeFromCart,
    clearCart,
    applyCoupon,
    removeCoupon,
    subtotal,
    discountAmount,
    appliedCoupon,
    totalItems
  } = useCart();
  const { addToast } = useToast();

  const [couponCode, setCouponCode] = useState('');
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);

  const couponApplied = Boolean(appliedCoupon);
  const appliedDiscount = discountAmount || 0;

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    setIsApplyingCoupon(true);
    const res = await applyCoupon(couponCode.trim());
    setIsApplyingCoupon(false);
    if (res.success) {
      addToast(`تم تطبيق كود الخصم "${res.cart?.coupon?.code || couponCode.toUpperCase()}" بنجاح 🎉`, 'success');
    } else {
      addToast(res.message || 'كود الخصم غير صالح أو منتهي الصلاحية', 'error');
    }
  };

  const handleRemoveCoupon = async () => {
    await removeCoupon();
    setCouponCode('');
    addToast('تمت إزالة كود الخصم', 'info');
  };

  const isFreeShipping = subtotal >= STORE_CONFIG.shipping.freeShippingThreshold;
  const estimatedShipping = isFreeShipping ? 0 : STORE_CONFIG.shipping.defaultFee;
  const grandTotal = Math.max(0, subtotal - appliedDiscount + estimatedShipping);

  if (cart.length === 0) {
    return (
      <div className="min-h-[75vh] bg-slate-50 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: 'سلة المشتريات' }]} />
          <EmptyState
            icon={ShoppingBag}
            title="سلة المشتريات فارغة حالياً"
            description="لم تقم بإضافة أي كتب إلى سلة مشترياتك بعد. استكشف مجموعتنا الواسعة وابدأ رحلة قراءتك الآن!"
            actionText="تصفح الكتب والبدء بالتسوق"
            actionLink="/books"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Breadcrumbs */}
        <Breadcrumbs items={[{ label: 'سلة المشتريات' }]} />

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-6 border-b border-slate-200">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
              سلة المشتريات
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              لديك <strong className="text-blue-900 font-bold">{totalItems} كتب</strong> في سلتك
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              if (window.confirm('هل أنت متأكد من رغبتك في تفريغ سلة المشتريات؟')) {
                clearCart();
                addToast('تم تفريغ السلة بنجاح', 'info');
              }
            }}
            className="flex items-center gap-1.5 text-xs font-bold text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 px-3 py-2 rounded-xl transition-colors self-start sm:self-auto"
          >
            <Trash2 className="w-4 h-4" />
            <span>تفريغ السلة بالكامل</span>
          </button>
        </div>

        {/* Free Shipping Progress Bar */}
        <div className="mb-6 sm:mb-8 p-3.5 sm:p-4 rounded-2xl bg-white border border-blue-100 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-1.5 text-xs font-bold mb-2">
            <span className="flex items-center gap-1.5 text-blue-900 min-w-0">
              <Truck className="w-4 h-4 text-blue-700 shrink-0" />
              {isFreeShipping ? (
                <span className="text-emerald-700">تهانينا! لقد حصلت على شحن مجاني لطلبك 🎁</span>
              ) : (
                <span className="text-[11px] sm:text-xs">
                  أضف منتجات بقيمة <strong className="text-[#e4007f] font-mono">{formatPrice(STORE_CONFIG.shipping.freeShippingThreshold - subtotal)}</strong> للحصول على شحن مجاني!
                </span>
              )}
            </span>
            <span className="font-mono text-slate-500 shrink-0 text-xs">
              {Math.min(100, Math.round((subtotal / STORE_CONFIG.shipping.freeShippingThreshold) * 100))}%
            </span>
          </div>

          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isFreeShipping ? 'bg-emerald-500' : 'bg-gradient-to-l from-[#e4007f] to-blue-600'
              }`}
              style={{
                width: `${Math.min(100, Math.round((subtotal / STORE_CONFIG.shipping.freeShippingThreshold) * 100))}%`
              }}
            />
          </div>
        </div>

        {/* Main 2-Column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
          
          {/* Left/Items Column (8 cols) */}
          <div className="lg:col-span-8 space-y-4">
            <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden divide-y divide-slate-100">
              {cart.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 hover:bg-slate-50/50 transition-colors"
                >
                  {/* Cover & Title */}
                  <div className="flex items-start sm:items-center gap-3 sm:gap-4 flex-1 min-w-0 w-full">
                    <Link to={`/book/${item.id}`} className="shrink-0">
                      <img
                        src={item.cover}
                        alt={item.title}
                        className="w-16 h-22 sm:w-20 sm:h-26 object-cover rounded-xl shadow-xs border border-slate-100"
                      />
                    </Link>

                    <div className="space-y-1 min-w-0 flex-1">
                      <span className="text-[10px] sm:text-[11px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md inline-block">
                        {item.categoryName}
                      </span>
                      <h3 className="font-bold text-xs sm:text-base text-slate-900 line-clamp-2">
                        <Link to={`/book/${item.id}`} className="hover:text-blue-800">
                          {item.title}
                        </Link>
                      </h3>
                      <p className="text-[11px] sm:text-xs text-slate-500 truncate">
                        {item.author}
                      </p>
                      <div className="text-xs font-bold text-slate-900 font-mono sm:hidden pt-0.5">
                        سعر النسخة: {formatPrice(item.price)}
                      </div>
                    </div>
                  </div>

                  {/* Quantity & Item Subtotal */}
                  <div className="flex items-center justify-between sm:justify-end gap-2.5 sm:gap-6 w-full sm:w-auto pt-2.5 sm:pt-0 border-t sm:border-0 border-slate-100">
                    <QuantitySelector
                      quantity={item.quantity}
                      max={item.stock || 20}
                      onChange={(newQty) => updateQuantity(item.id, newQty)}
                      size="sm"
                    />

                    <div className="text-left sm:text-right shrink-0">
                      <div className="text-sm sm:text-base font-black text-slate-950 font-mono">
                        {formatPrice(item.price * item.quantity)}
                      </div>
                      <div className="hidden sm:block text-[11px] text-slate-400">
                        ({formatPrice(item.price)} / نسخة)
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id)}
                      className="p-1.5 sm:p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors shrink-0"
                      title="حذف من السلة"
                      aria-label="حذف هذا الكتاب"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Continue Shopping Link */}
            <div className="pt-2 flex items-center justify-between">
              <Link
                to="/books"
                className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-600 hover:text-blue-900 transition-colors"
              >
                <ArrowRight className="w-4 h-4" />
                <span>متابعة التسوق وإضافة المزيد</span>
              </Link>
            </div>
          </div>

          {/* Right/Order Summary Column (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Summary Box */}
            <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 p-4 sm:p-6 shadow-xs space-y-5 sm:space-y-6">
              <h3 className="font-bold text-base sm:text-lg text-slate-900 pb-3 sm:pb-4 border-b border-slate-100">
                ملخص الحساب والطلب
              </h3>

              {/* Coupon Code Input */}
              <form onSubmit={handleApplyCoupon} className="space-y-2">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5" htmlFor="coupon">
                  <Tag className="w-3.5 h-3.5 text-amber-600" />
                  <span>هل لديك كود خصم؟</span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    id="coupon"
                    value={couponApplied ? appliedCoupon.code : couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    placeholder="أدخل كود الخصم"
                    disabled={couponApplied || isApplyingCoupon}
                    className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono uppercase focus:outline-none focus:border-blue-900"
                  />
                  {couponApplied ? (
                    <button
                      type="button"
                      onClick={handleRemoveCoupon}
                      className="px-3.5 sm:px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs transition-colors shrink-0"
                    >
                      إزالة
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={isApplyingCoupon || !couponCode.trim()}
                      className="px-3.5 sm:px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 text-white font-bold text-xs transition-colors shrink-0"
                    >
                      {isApplyingCoupon ? '...' : 'تطبيق'}
                    </button>
                  )}
                </div>
              </form>

              {/* Price Calculations */}
              <div className="space-y-2.5 sm:space-y-3 text-xs sm:text-sm text-slate-600 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <span>المجموع الفرعي ({totalItems} كتاب):</span>
                  <span className="font-bold text-slate-900 font-mono">{formatPrice(subtotal)}</span>
                </div>

                {appliedDiscount > 0 && (
                  <div className="flex items-center justify-between text-emerald-600 font-bold">
                    <span>خصم الكوبون:</span>
                    <span className="font-mono">- {formatPrice(appliedDiscount)}</span>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <span>الشحن التقديري:</span>
                  {isFreeShipping ? (
                    <span className="font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                      شحن مجاني
                    </span>
                  ) : (
                    <span className="font-bold text-slate-900 font-mono">{formatPrice(estimatedShipping)}</span>
                  )}
                </div>

                {/* Grand Total */}
                <div className="pt-3.5 sm:pt-4 border-t border-slate-200 flex items-baseline justify-between text-sm sm:text-base font-black text-slate-950">
                  <span>الإجمالي النهائي:</span>
                  <span className="text-xl sm:text-2xl text-blue-950 font-mono">
                    {formatPrice(grandTotal)}
                  </span>
                </div>
              </div>

              {/* Checkout CTA Button */}
              <button
                type="button"
                id="proceed-to-checkout-btn"
                onClick={() => navigate('/checkout')}
                className="w-full flex items-center justify-center gap-2 py-3.5 sm:py-4 rounded-2xl bg-[#e4007f] hover:bg-[#cc0072] text-white font-black text-sm sm:text-base shadow-xl shadow-[#e4007f]/25 hover:shadow-[#e4007f]/35 transition-all duration-200 active:scale-95"
              >
                <span>التقدم لإتمام الطلب</span>
                <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>

              <div className="pt-1">
                <InstaPayBox compact={true} />
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
