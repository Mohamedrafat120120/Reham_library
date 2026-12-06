import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Filter, 
  Eye, 
  Trash2, 
  ShoppingBag, 
  Clock, 
  CheckCircle2, 
  Phone, 
  X,
  CreditCard
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { Header } from '../components/common/Header';
import { OrderDetailsModal } from '../components/orders/OrderDetailsModal';
import { ConfirmModal } from '../components/common/ConfirmModal';

export function OrdersPage({ onOpenSidebar }) {
  const { orders, updateOrderStatus, deleteOrder } = useAdmin();

  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all', 'Pending', 'Confirmed'

  // Modal States
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [orderToDelete, setOrderToDelete] = useState(null);

  // Filtered Orders
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const q = searchTerm.toLowerCase().trim();
      const orderId = (order.id || order.orderId || '').toLowerCase();
      const customer = (order.customerName || '').toLowerCase();
      const phone = (order.phone || '').toLowerCase();

      const matchesSearch =
        q === '' ||
        orderId.includes(q) ||
        customer.includes(q) ||
        phone.includes(q);

      const status = (order.status || '').toLowerCase();
      let matchesStatus = true;
      if (statusFilter === 'Pending') {
        matchesStatus = status === 'pending';
      } else if (statusFilter === 'Confirmed') {
        matchesStatus = status === 'confirmed';
      }

      return matchesSearch && matchesStatus;
    });
  }, [orders, searchTerm, statusFilter]);

  // Counts for tabs
  const pendingCount = orders.filter((o) => (o.status || '').toLowerCase() === 'pending').length;
  const confirmedCount = orders.filter((o) => (o.status || '').toLowerCase() === 'confirmed').length;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header
        title="إدارة الطلبات"
        subtitle={`متابعة وتحديث طلبات العملاء والحالات (${orders.length} طلب إجمالي)`}
        onOpenSidebar={onOpenSidebar}
      />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-5">
        {/* Filter Tabs and Search Bar */}
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs flex flex-col sm:flex-row gap-4 items-center justify-between">
          {/* Status Tabs */}
          <div className="flex items-center gap-1.5 p-1 bg-gray-100 rounded-lg w-full sm:w-auto">
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors flex-1 sm:flex-initial ${
                statusFilter === 'all'
                  ? 'bg-white text-gray-900 shadow-2xs'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              الكل ({orders.length})
            </button>

            <button
              onClick={() => setStatusFilter('Pending')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors flex items-center justify-center gap-1.5 flex-1 sm:flex-initial ${
                statusFilter === 'Pending'
                  ? 'bg-white text-amber-700 shadow-2xs'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Clock className="w-3.5 h-3.5 text-amber-500" />
              <span>قيد الانتظار ({pendingCount})</span>
            </button>

            <button
              onClick={() => setStatusFilter('Confirmed')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors flex items-center justify-center gap-1.5 flex-1 sm:flex-initial ${
                statusFilter === 'Confirmed'
                  ? 'bg-white text-emerald-700 shadow-2xs'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
              <span>المؤكدة ({confirmedCount})</span>
            </button>
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="بحث برقم الطلب، اسم العميل، الهاتف..."
              className="w-full pr-9 pl-8 py-2 text-sm rounded-lg border border-gray-200 bg-gray-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-600 transition-all"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-0.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Orders Table */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-right admin-table">
              <thead>
                <tr>
                  <th>رقم الطلب</th>
                  <th>اسم العميل</th>
                  <th>رقم الهاتف</th>
                  <th>تاريخ الطلب</th>
                  <th>إجمالي السعر</th>
                  <th>طريقة الدفع</th>
                  <th>حالة الطلب</th>
                  <th className="text-center" style={{ width: '160px' }}>الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-gray-500">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <ShoppingBag className="w-8 h-8 text-gray-300" />
                        <p className="text-sm font-medium">لا توجد طلبات تطابق معايير البحث الحالية.</p>
                        {(searchTerm || statusFilter !== 'all') && (
                          <button
                            onClick={() => {
                              setSearchTerm('');
                              setStatusFilter('all');
                            }}
                            className="text-xs text-indigo-600 font-semibold hover:underline mt-1"
                          >
                            عرض كافة الطلبات
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((order) => {
                    const orderId = order.id || order.orderId;
                    const isConfirmed = (order.status || '').toLowerCase() === 'confirmed';

                    return (
                      <tr key={orderId} className="hover:bg-gray-50/80 transition-colors">
                        {/* Order ID */}
                        <td className="font-mono font-bold text-indigo-600">
                          {orderId}
                        </td>

                        {/* Customer Name */}
                        <td>
                          <div className="font-semibold text-gray-900">
                            {order.customerName || 'غير مسجل'}
                          </div>
                          {order.governorate && (
                            <span className="text-[11px] text-gray-400 block mt-0.5">
                              {order.governorate}
                            </span>
                          )}
                        </td>

                        {/* Phone Number */}
                        <td>
                          <a
                            href={`tel:${order.phone}`}
                            className="font-mono text-gray-700 hover:text-indigo-600 hover:underline block"
                            dir="ltr"
                          >
                            {order.phone || '-'}
                          </a>
                        </td>

                        {/* Order Date */}
                        <td className="text-xs text-gray-600 whitespace-nowrap">
                          {order.orderDate
                            ? new Date(order.orderDate).toLocaleDateString('ar-EG', {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })
                            : '-'}
                        </td>

                        {/* Total Price */}
                        <td className="font-extrabold text-gray-900 whitespace-nowrap">
                          {order.totalPrice ? `${order.totalPrice.toLocaleString()} ج.م` : '0 ج.م'}
                        </td>

                        {/* Payment Method */}
                        <td className="text-xs text-gray-600 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1">
                            <CreditCard className="w-3.5 h-3.5 text-gray-400" />
                            <span>{order.paymentMethod || 'إنستاباي (InstaPay)'}</span>
                          </span>
                        </td>

                        {/* Order Status */}
                        <td>
                          <div className="flex items-center gap-2">
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
                                isConfirmed
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-amber-50 text-amber-700 border border-amber-200'
                              }`}
                            >
                              {isConfirmed ? (
                                <>
                                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                  <span>مؤكد (Confirmed)</span>
                                </>
                              ) : (
                                <>
                                  <Clock className="w-3 h-3 text-amber-600" />
                                  <span>قيد الانتظار (Pending)</span>
                                </>
                              )}
                            </span>
                          </div>
                        </td>

                        {/* Actions */}
                        <td className="text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            {/* Quick Status Toggle Button */}
                            <button
                              onClick={() =>
                                updateOrderStatus(
                                  orderId,
                                  isConfirmed ? 'Pending' : 'Confirmed'
                                )
                              }
                              className={`px-2 py-1 text-xs font-medium rounded-md border transition-colors ${
                                isConfirmed
                                  ? 'border-amber-200 text-amber-700 bg-amber-50 hover:bg-amber-100'
                                  : 'border-emerald-200 text-emerald-700 bg-emerald-50 hover:bg-emerald-100'
                              }`}
                              title={isConfirmed ? 'تحويل إلى معلق' : 'تأكيد الطلب'}
                            >
                              {isConfirmed ? 'إرجاع كمعلق' : 'تأكيد الطلب'}
                            </button>

                            {/* View Details */}
                            <button
                              onClick={() => setSelectedOrder(order)}
                              className="p-1.5 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"
                              title="عرض كافة تفاصيل الطلب"
                            >
                              <Eye className="w-4 h-4" />
                            </button>

                            {/* Delete */}
                            <button
                              onClick={() => setOrderToDelete(order)}
                              className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors"
                              title="حذف الطلب"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Order Details Modal */}
      <OrderDetailsModal
        isOpen={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        order={selectedOrder}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(orderToDelete)}
        onClose={() => setOrderToDelete(null)}
        onConfirm={() => {
          if (orderToDelete) {
            deleteOrder(orderToDelete.id || orderToDelete.orderId);
          }
        }}
        title="تأكيد حذف الطلب"
        message={`هل أنت متأكد من حذف الطلب رقم "${orderToDelete?.id || orderToDelete?.orderId}"؟`}
        confirmText="حذف الطلب"
      />
    </div>
  );
}
