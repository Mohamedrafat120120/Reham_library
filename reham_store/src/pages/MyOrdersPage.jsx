import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  Calendar,
  Truck,
  CheckCircle2,
  Clock,
  ArrowRight,
  ArrowLeft,
  ExternalLink,
  MessageCircle,
  ShoppingBag,
  MapPin
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { orderService } from '../services/orderService';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { EmptyState } from '../components/common/EmptyState';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { formatPrice } from '../utils/formatters';
import { STORE_CONFIG } from '../config/storeConfig';

export const MyOrdersPage = () => {
  const { user } = useAuth();
  const { isRtl, t } = useLanguage();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadOrders() {
      setLoading(true);
      try {
        const history = await orderService.getOrderHistory();
        setOrders(history);
      } catch (err) {
        console.error('Failed to load orders', err);
      } finally {
        setLoading(false);
      }
    }
    loadOrders();
  }, [user]);

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm('هل أنت متأكد من رغبتك في إلغاء هذا الطلب؟')) return;
    try {
      const updated = await orderService.cancelOrder(orderId, 'إلغاء بواسطة العميل');
      setOrders((prev) =>
        prev.map((o) => (o.id === updated.id || o.orderId === updated.orderId ? updated : o))
      );
    } catch (err) {
      alert(err.message || 'تعذر إلغاء الطلب');
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'delivered':
        return {
          label: 'تم التوصيل بنجاح',
          icon: CheckCircle2,
          style: 'bg-emerald-50 text-emerald-700 border-emerald-200'
        };
      case 'shipped':
        return {
          label: 'جاري التوصيل مع مندوب الشحن',
          icon: Truck,
          style: 'bg-blue-50 text-blue-700 border-blue-200'
        };
      case 'processing':
        return {
          label: 'جاري تجهيز وتغليف الطلب',
          icon: Clock,
          style: 'bg-amber-50 text-amber-700 border-amber-200'
        };
      default:
        return {
          label: 'قيد مراجعة وتأكيد الدفع (InstaPay)',
          icon: Clock,
          style: 'bg-purple-50 text-[#2d126b] border-purple-200'
        };
    }
  };

  if (loading) {
    return <LoadingSpinner text="جاري تحميل سجل الطلبات..." fullPage={true} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumbs items={[{ label: t.myOrders }]} />

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-6 border-b border-slate-200">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
              {t.myOrders}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              متابعة حالة شحناتك وفواتير مشترياتك السابقة
            </p>
          </div>
          <Link
            to="/books"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#2d126b] hover:bg-[#3f169f] text-white font-bold text-xs shadow-sm transition-all"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>تسوق المزيد من الأدوات والكتب</span>
          </Link>
        </div>

        {/* Orders List or Empty State */}
        {orders.length === 0 ? (
          <EmptyState
            icon={Package}
            title="لا توجد طلبات سابقة حتى الآن"
            description="لم تقم بإتمام أي طلبات شراء بعد. استكشف أقسام الأدوات المكتبية، المدرسية والكتب الآن!"
            actionText="تصفح المنتجات وبدء التسوق"
            actionLink="/books"
          />
        ) : (
          <div className="space-y-6">
            {orders.map((order) => {
              const statusInfo = getStatusBadge(order.status);
              const StatusIcon = statusInfo.icon;
              const formattedDate = order.createdAt
                ? new Date(order.createdAt).toLocaleDateString(isRtl ? 'ar-EG' : 'en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })
                : 'طلب حديث';

              return (
                <div
                  key={order.orderId}
                  className="bg-white rounded-3xl border border-slate-200/80 shadow-xs hover:shadow-md transition-shadow overflow-hidden"
                >
                  {/* Order Top Meta */}
                  <div className="p-4 sm:p-6 bg-slate-50/70 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-3 sm:gap-6">
                      <div>
                        <span className="text-[11px] text-slate-400 block font-medium">رقم الطلب</span>
                        <span className="text-xs sm:text-sm font-black font-mono text-slate-900 select-all" dir="ltr">
                          {order.orderId}
                        </span>
                      </div>

                      <div className="border-r sm:border-r border-slate-200 pr-3 sm:pr-6">
                        <span className="text-[11px] text-slate-400 block font-medium">تاريخ الطلب</span>
                        <span className="text-xs font-semibold text-slate-700">
                          {formattedDate}
                        </span>
                      </div>

                      <div className="border-r sm:border-r border-slate-200 pr-3 sm:pr-6">
                        <span className="text-[11px] text-slate-400 block font-medium">إجمالي الفاتورة</span>
                        <span className="text-xs sm:text-sm font-black text-[#2d126b] font-mono">
                          {formatPrice(order.total)}
                        </span>
                      </div>
                    </div>

                    {/* Status Pill */}
                    <div
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border ${statusInfo.style}`}
                    >
                      <StatusIcon className="w-3.5 h-3.5" />
                      <span>{statusInfo.label}</span>
                    </div>
                  </div>

                  {/* Items Listing */}
                  <div className="p-4 sm:p-6 divide-y divide-slate-100">
                    {order.items &&
                      order.items.map((item, idx) => (
                        <div key={idx} className="py-3 flex items-center justify-between gap-4 first:pt-0 last:pb-0">
                          <div className="flex items-center gap-3">
                            <img
                              src={item.image || item.cover}
                              alt={item.name || item.title}
                              className="w-12 h-14 object-cover rounded-xl shadow-xs border border-slate-100"
                            />
                            <div>
                              <h4 className="text-xs sm:text-sm font-bold text-slate-900 line-clamp-1">
                                {item.name || item.title}
                              </h4>
                              <p className="text-[11px] text-slate-500 mt-0.5">
                                الكمية: <strong className="text-slate-800">{item.quantity}</strong> × {formatPrice(item.unitPrice ?? item.price)}
                              </p>
                            </div>
                          </div>
                          <span className="text-xs sm:text-sm font-black font-mono text-slate-800 shrink-0">
                            {formatPrice(item.lineTotal ?? (item.unitPrice ?? item.price) * item.quantity)}
                          </span>
                        </div>
                      ))}
                  </div>

                  {/* Bottom Footer: Shipping Details & Actions */}
                  <div className="p-4 sm:p-6 bg-slate-50/40 border-t border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2 text-slate-600">
                      <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                      <span>
                        عنوان الشحن:{' '}
                        <strong>
                          {order.shippingAddress?.governorateName || order.governorateName || 'مصر'} -{' '}
                          {order.shippingAddress?.city || order.customer?.city ? `${order.shippingAddress?.city || order.customer?.city}، ` : ''}
                          {order.shippingAddress?.address || order.customer?.address || 'العنوان المسجل'}
                        </strong>
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {(order.status === 'pending' || order.status === 'confirmed') && (
                        <button
                          type="button"
                          onClick={() => handleCancelOrder(order.id || order.orderId)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 text-rose-700 hover:bg-rose-100 font-bold border border-rose-200/60 transition-colors"
                        >
                          إلغاء الطلب
                        </button>
                      )}
                      <a
                        href={`https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(
                          `مرحباً مكتبة ريهام، أود الاستفسار عن حالة طلبي رقم (${order.orderNumber || order.orderId})`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 hover:bg-emerald-100 font-bold border border-emerald-200/60 transition-colors"
                      >
                        <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                        <span>متابعة الشحنة عبر واتساب</span>
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

