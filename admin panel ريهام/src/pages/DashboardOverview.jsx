import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Package, 
  ShoppingBag, 
  Users, 
  Clock, 
  AlertTriangle, 
  ArrowLeft,
  Eye,
  CheckCircle2
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { Header } from '../components/common/Header';
import { StatCard } from '../components/common/StatCard';
import { OrderDetailsModal } from '../components/orders/OrderDetailsModal';

export function DashboardOverview({ onOpenSidebar }) {
  const { stats, orders, updateOrderStatus } = useAdmin();
  const [selectedOrder, setSelectedOrder] = useState(null);

  // Take the 5 most recent orders
  const recentOrders = [...orders]
    .sort((a, b) => new Date(b.orderDate || 0) - new Date(a.orderDate || 0))
    .slice(0, 5);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header
        title="لوحة التحكم الرئيسية"
        subtitle="نظرة عامة ومباشرة على منتجات وطلبات المتجر"
        onOpenSidebar={onOpenSidebar}
      />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
        {/* 1. Statistic Cards (Only the 5 requested stats) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {/* Total Products */}
          <StatCard
            title="إجمالي المنتجات"
            value={stats.totalProducts}
            icon={Package}
            badge="منتج مسجل"
            color="indigo"
          />

          {/* Total Orders */}
          <StatCard
            title="إجمالي الطلبات"
            value={stats.totalOrders}
            icon={ShoppingBag}
            badge="طلب مسجل"
            color="blue"
          />

          {/* Total Customers */}
          <StatCard
            title="إجمالي العملاء"
            value={stats.totalCustomers}
            icon={Users}
            badge="عميل مسجل"
            color="emerald"
          />

          {/* Pending Orders */}
          <StatCard
            title="الطلبات المعلقة"
            value={stats.pendingOrders}
            icon={Clock}
            badge="تحتاج متابعة"
            color="amber"
          />

          {/* Low Stock Products */}
          <StatCard
            title="منتجات أوشكت على النفاد"
            value={stats.lowStockProducts}
            icon={AlertTriangle}
            badge="المخزون 5 أو أقل"
            color="rose"
          />
        </div>

        {/* 2. Recent Orders Table */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-xs">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-gray-900">
                أحدث الطلبات
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                قائمة بآخر 5 طلبات تم تسجيلها في المتجر
              </p>
            </div>

            <Link
              to="/orders"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition-colors"
            >
              <span>عرض كافة الطلبات</span>
              <ArrowLeft className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-right admin-table">
              <thead>
                <tr>
                  <th>رقم الطلب</th>
                  <th>العميل</th>
                  <th>رقم الهاتف</th>
                  <th>التاريخ</th>
                  <th>الإجمالي</th>
                  <th>طريقة الدفع</th>
                  <th>الحالة</th>
                  <th className="text-center">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {recentOrders.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-gray-500 text-sm">
                      لا توجد طلبات مسجلة حالياً.
                    </td>
                  </tr>
                ) : (
                  recentOrders.map((order) => {
                    const orderId = order.id || order.orderId;
                    const isConfirmed = (order.status || '').toLowerCase() === 'confirmed';

                    return (
                      <tr key={orderId} className="hover:bg-gray-50/80 transition-colors">
                        <td className="font-mono font-medium text-indigo-600">
                          {orderId}
                        </td>
                        <td className="font-semibold text-gray-900">
                          {order.customerName || 'غير مسجل'}
                        </td>
                        <td className="font-mono text-gray-600" dir="ltr">
                          {order.phone || '-'}
                        </td>
                        <td className="text-xs text-gray-500">
                          {order.orderDate
                            ? new Date(order.orderDate).toLocaleDateString('ar-EG', {
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })
                            : '-'}
                        </td>
                        <td className="font-bold text-gray-900">
                          {order.totalPrice ? `${order.totalPrice} ج.م` : '-'}
                        </td>
                        <td className="text-xs text-gray-600">
                          {order.paymentMethod || 'إنستاباي'}
                        </td>
                        <td>
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              isConfirmed
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-amber-50 text-amber-700 border border-amber-200'
                            }`}
                          >
                            {isConfirmed ? 'مؤكد' : 'معلق'}
                          </span>
                        </td>
                        <td className="text-center">
                          <button
                            onClick={() => setSelectedOrder(order)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>عرض التفاصيل</span>
                          </button>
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
    </div>
  );
}
