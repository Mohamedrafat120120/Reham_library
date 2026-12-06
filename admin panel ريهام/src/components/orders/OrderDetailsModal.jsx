import React from 'react';
import { 
  X, 
  User, 
  Phone, 
  MapPin, 
  Calendar, 
  CreditCard, 
  MessageSquare, 
  CheckCircle2, 
  Clock, 
  ExternalLink 
} from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';

export function OrderDetailsModal({ isOpen, onClose, order }) {
  const { updateOrderStatus } = useAdmin();

  if (!isOpen || !order) return null;

  const orderId = order.id || order.orderId;
  const isPending = (order.status || '').toLowerCase() === 'pending';
  const isConfirmed = (order.status || '').toLowerCase() === 'confirmed';

  // Format phone for WhatsApp
  const cleanPhone = (order.phone || '').replace(/[^0-9]/g, '');
  const waNumber = cleanPhone.startsWith('0') ? `2${cleanPhone}` : cleanPhone;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/40 backdrop-blur-2xs overflow-y-auto">
      <div 
        className="bg-white rounded-xl shadow-xl border border-gray-200 max-w-2xl w-full my-8 overflow-hidden animate-in fade-in zoom-in-95 duration-150"
        dir="rtl"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/70">
          <div className="flex items-center gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-gray-900">
                  تفاصيل الطلب: {orderId}
                </h2>
                <span
                  className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${
                    isConfirmed
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-amber-50 text-amber-700 border border-amber-200'
                  }`}
                >
                  {isConfirmed ? 'مؤكد (Confirmed)' : 'قيد الانتظار (Pending)'}
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                <span>
                  {order.orderDate
                    ? new Date(order.orderDate).toLocaleDateString('ar-EG', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })
                    : 'تاريخ غير محدد'}
                </span>
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-700 p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Quick Status Action Switcher */}
          <div className="bg-gray-50 p-3.5 rounded-lg border border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-3">
            <span className="text-xs font-semibold text-gray-600">
              تحديث حالة هذا الطلب:
            </span>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => updateOrderStatus(orderId, 'Pending')}
                className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                  isPending
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-100'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>قيد الانتظار (Pending)</span>
              </button>

              <button
                type="button"
                onClick={() => updateOrderStatus(orderId, 'Confirmed')}
                className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                  isConfirmed
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-100'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>تأكيد الطلب (Confirmed)</span>
              </button>
            </div>
          </div>

          {/* Customer Information Card */}
          <div className="border border-gray-200 rounded-lg p-4 space-y-3 bg-white">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
              <User className="w-4 h-4 text-gray-500" />
              <span>بيانات العميل والشحن</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-xs text-gray-400 block mb-0.5">اسم العميل:</span>
                <span className="font-semibold text-gray-900">{order.customerName || 'غير مسجل'}</span>
              </div>

              <div>
                <span className="text-xs text-gray-400 block mb-0.5">رقم الهاتف:</span>
                <div className="flex items-center gap-2">
                  <a
                    href={`tel:${order.phone}`}
                    className="font-mono font-semibold text-indigo-600 hover:underline"
                    dir="ltr"
                  >
                    {order.phone || 'غير مسجل'}
                  </a>
                  {order.phone && (
                    <a
                      href={`https://wa.me/${waNumber}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition-colors flex items-center gap-1"
                      title="مراسلة عبر واتساب"
                    >
                      <span>واتساب</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>

              <div>
                <span className="text-xs text-gray-400 block mb-0.5">المحافظة:</span>
                <span className="text-gray-800">{order.governorate || 'القاهرة'}</span>
              </div>

              <div>
                <span className="text-xs text-gray-400 block mb-0.5">طريقة الدفع:</span>
                <span className="inline-flex items-center gap-1 text-gray-800 font-medium">
                  <CreditCard className="w-3.5 h-3.5 text-gray-400" />
                  {order.paymentMethod || 'إنستاباي (InstaPay)'}
                </span>
              </div>

              <div className="sm:col-span-2">
                <span className="text-xs text-gray-400 block mb-0.5">العنوان التفصيلي:</span>
                <span className="text-gray-700 flex items-start gap-1.5">
                  <MapPin className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
                  <span>{order.address || 'لم يتم تحديد عنوان تفصيلي'}</span>
                </span>
              </div>

              {order.notes && (
                <div className="sm:col-span-2 bg-amber-50/60 p-2.5 rounded-md border border-amber-100 text-xs text-amber-900 flex items-start gap-2">
                  <MessageSquare className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold block">ملاحظات العميل:</span>
                    <span>{order.notes}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Ordered Products Table */}
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <div className="bg-gray-50 px-4 py-2.5 border-b border-gray-200 font-bold text-xs text-gray-600">
              المنتجات المطلوبة ({order.items?.length || 0})
            </div>

            <div className="divide-y divide-gray-100">
              {order.items && order.items.length > 0 ? (
                order.items.map((item, idx) => (
                  <div key={idx} className="p-3.5 flex items-center justify-between gap-3 text-sm">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-lg bg-gray-50 border border-gray-200 overflow-hidden shrink-0">
                        <img
                          src={item.image || 'https://images.unsplash.com/photo-1585336261026-77884d436a5a?auto=format&fit=crop&w=150&q=80'}
                          alt={item.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.src = 'https://images.unsplash.com/photo-1585336261026-77884d436a5a?auto=format&fit=crop&w=150&q=80';
                          }}
                        />
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900 leading-tight">
                          {item.name}
                        </h4>
                        <div className="text-xs text-gray-500 mt-1 flex items-center gap-2">
                          <span>السعر: {item.price} ج.م</span>
                          <span>•</span>
                          <span>الكمية: {item.quantity}</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-left font-bold text-gray-900 shrink-0">
                      {(item.price * item.quantity).toLocaleString()} ج.م
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-4 text-center text-xs text-gray-500">
                  لا توجد منتجات مسجلة في هذا الطلب.
                </div>
              )}
            </div>

            {/* Total Footer */}
            <div className="bg-gray-50 px-4 py-3 border-t border-gray-200 flex items-center justify-between">
              <span className="text-sm font-bold text-gray-700">إجمالي الطلب:</span>
              <span className="text-lg font-extrabold text-indigo-700">
                {order.totalPrice ? order.totalPrice.toLocaleString() : 0} ج.م
              </span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 bg-gray-50/70 flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-sm font-medium text-gray-700 bg-white hover:bg-gray-100 border border-gray-200 rounded-lg shadow-2xs transition-colors"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
}
