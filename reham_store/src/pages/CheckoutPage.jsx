import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MessageCircle,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  ShoppingBag,
  AlertTriangle
} from 'lucide-react';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { CheckoutForm } from '../components/checkout/CheckoutForm';
import { OrderSummaryCard } from '../components/checkout/OrderSummaryCard';
import { InstaPayBox } from '../components/common/InstaPayBox';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { orderService } from '../services/orderService';
import { settingsService } from '../services/settingsService';
import { generateWhatsAppOrderUrl, openWhatsApp } from '../utils/whatsappHelper';
import { STORE_CONFIG } from '../config/storeConfig';
import { formatPrice } from '../utils/formatters';

export const CheckoutPage = () => {
  const navigate = useNavigate();
  const { cart, subtotal, discountAmount, refreshCart } = useCart();
  const { user } = useAuth();
  const { addToast } = useToast();

  // Form State
  const [formData, setFormData] = useState({
    fullName: user?.fullName || '',
    phone: user?.phone || '',
    whatsapp: user?.phone || '',
    governorate: 'cairo',
    city: '',
    address: '',
    notes: ''
  });

  const [errors, setErrors] = useState({});
  const [shippingFee, setShippingFee] = useState(35);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Recalculate shipping whenever governorate or subtotal changes
  useEffect(() => {
    async function updateShipping() {
      const fee = await settingsService.calculateShippingFee(formData.governorate, subtotal);
      setShippingFee(fee);
    }
    updateShipping();
  }, [formData.governorate, subtotal]);

  // Redirect if cart is empty
  useEffect(() => {
    if (cart.length === 0) {
      navigate('/cart');
    }
  }, [cart, navigate]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear field error on change
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = 'يرجى كتابة الاسم بالكامل';
    } else if (formData.fullName.trim().length < 3) {
      newErrors.fullName = 'الاسم يجب أن يحتوي على 3 أحرف على الأقل';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'يرجى كتابة رقم الهاتف';
    } else if (!/^01[0125][0-9]{8}$/.test(formData.phone.replace(/[\s-]/g, ''))) {
      newErrors.phone = 'يرجى إدخال رقم هاتف مصري صحيح يبدأ بـ 01 (11 رقماً)';
    }

    if (!formData.city.trim()) {
      newErrors.city = 'يرجى تحديد المدينة أو المركز أو المنطقة';
    }

    if (!formData.address.trim()) {
      newErrors.address = 'يرجى كتابة العنوان بالتفصيل';
    } else if (formData.address.trim().length < 8) {
      newErrors.address = 'يرجى كتابة تفاصيل كافية للعنوان (الشارع، رقم المبنى، إلخ)';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleConfirmOrder = async () => {
    if (!validateForm()) {
      addToast('يرجى تصحيح الأخطاء في استمارة البيانات أولاً', 'error');
      return;
    }

    setIsSubmitting(true);

    try {
      const governorateObj = STORE_CONFIG.shipping.governorateRates.find(
        (g) => g.id === formData.governorate
      );
      const governorateName = governorateObj ? governorateObj.name : formData.governorate;
      const total = subtotal + shippingFee;

      // 1. Create order through real backend API (/api/v1/orders/checkout)
      const createdOrder = await orderService.createOrder({
        shippingAddress: {
          fullName: formData.fullName.trim(),
          phone: formData.phone.trim(),
          whatsapp: formData.whatsapp?.trim() || undefined,
          email: user?.email || undefined,
          governorateId: formData.governorate,
          city: formData.city.trim(),
          address: formData.address.trim(),
          notes: formData.notes?.trim() || ''
        },
        paymentMethod: 'instapay'
      });

      const orderIdentifier = createdOrder?.orderNumber || createdOrder?.orderId || createdOrder?.id;

      // 2. Generate WhatsApp message URL
      const whatsappUrl = generateWhatsAppOrderUrl({
        orderId: orderIdentifier,
        customer: formData,
        items: cart,
        subtotal: createdOrder?.pricing?.subtotal ?? subtotal,
        shippingFee: createdOrder?.pricing?.shippingFee ?? shippingFee,
        total: createdOrder?.pricing?.total ?? (subtotal - (discountAmount || 0) + shippingFee),
        governorateName
      });

      // 3. Open WhatsApp to send the order message
      openWhatsApp(whatsappUrl);

      // 4. Sync cleared cart from backend and notify
      await refreshCart();
      addToast('تم تسجيل طلبك بنجاح! يتم الآن توجيهك إلى صفحة التأكيد 🎉', 'success');

      // 5. Navigate to order success page
      navigate(`/order-success/${orderIdentifier}`, {
        state: { order: createdOrder }
      });
    } catch (err) {
      console.error('Order submission error:', err);
      addToast(err.message || 'حدث خطأ أثناء تسجيل الطلب، يرجى المحاولة مرة أخرى', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const currentGov = STORE_CONFIG.shipping.governorateRates.find(
    (g) => g.id === formData.governorate
  );

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Breadcrumbs */}
        <Breadcrumbs
          items={[
            { label: 'سلة المشتريات', href: '/cart' },
            { label: 'إتمام الطلب والدفع' }
          ]}
        />

        {/* Page Title */}
        <div className="pb-6 mb-6 border-b border-slate-200">
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
            إتمام الطلب وتأكيد الشحن
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            أكمل بياناتك ثم انسخ حساب InstaPay لتأكيد طلبك فورا عبر WhatsApp
          </p>
        </div>

        {/* 2-Column Checkout Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
          
          {/* Left Column: Form + InstaPay Box (7 cols) */}
          <div className="lg:col-span-7 space-y-5 sm:space-y-6">
            
            {/* 1. Customer Form */}
            <CheckoutForm
              formData={formData}
              onChange={handleInputChange}
              errors={errors}
            />

            {/* 2. InstaPay Payment Box */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 pr-1">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-purple-100 text-purple-900 flex items-center justify-center font-bold text-xs sm:text-sm shrink-0">
                  2
                </div>
                <span>طريقة الدفع (InstaPay حصرياً)</span>
              </div>
              <InstaPayBox highlight={true} />
            </div>

          </div>

          {/* Right Column: Order Summary + Submit Button (5 cols) */}
          <div className="lg:col-span-5 space-y-5 sm:space-y-6 lg:sticky lg:top-28">
            
            {/* Order Items & Calculations Card */}
            <OrderSummaryCard
              items={cart}
              subtotal={subtotal}
              shippingFee={shippingFee}
              total={subtotal + shippingFee}
              governorateName={currentGov ? currentGov.name : ''}
            />

            {/* Main Action Button: Submit via WhatsApp */}
            <div className="space-y-2.5 sm:space-y-3">
              <button
                type="button"
                id="submit-whatsapp-order-btn"
                onClick={handleConfirmOrder}
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-2 sm:gap-3 py-3.5 sm:py-5 px-4 sm:px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-black text-sm sm:text-lg shadow-xl shadow-emerald-600/25 transition-all duration-200 disabled:opacity-50 group"
              >
                <MessageCircle className="w-5 h-5 sm:w-6 sm:h-6 shrink-0 group-hover:rotate-12 transition-transform" />
                <span>{isSubmitting ? 'جاري تجهيز الطلب...' : 'تأكيد الطلب عبر WhatsApp'}</span>
              </button>

              <p className="text-center text-[10px] sm:text-[11px] text-slate-500 flex items-center justify-center gap-1.5 leading-relaxed">
                <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 shrink-0" />
                <span>بالضغط على الزر، سيتم فتح محادثة WhatsApp تلقائياً ببيانات طلبك.</span>
              </p>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
