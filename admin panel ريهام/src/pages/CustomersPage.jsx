import React, { useState, useEffect, useCallback } from 'react';
import { Search, Users, Mail, Phone, Calendar, ShoppingBag } from 'lucide-react';
import { Header } from '../components/common/Header';
import { adminCustomersApi } from '../services/api/customers.api';
import { useAdmin } from '../context/AdminContext';

export function CustomersPage({ onOpenSidebar }) {
  const { showToast } = useAdmin();
  const [customers, setCustomers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchCustomers = useCallback(
    async (page = 1, q = search) => {
      setLoading(true);
      try {
        const res = await adminCustomersApi.list({ page, limit: 20, search: q.trim() || undefined });
        setCustomers(res.customers || []);
        setPagination(res.pagination || { page, totalPages: 1, total: 0 });
      } catch (err) {
        showToast(err.message || 'تعذر تحميل قائمة العملاء', 'error');
      } finally {
        setLoading(false);
      }
    },
    [search, showToast]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCustomers(1, search);
    }, 250);
    return () => clearTimeout(timer);
  }, [search, fetchCustomers]);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header
        title="إدارة العملاء"
        subtitle={`قائمة العملاء المسجلين وإحصائيات الطلبات (${pagination.total} عميل)`}
        onOpenSidebar={onOpenSidebar}
      />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-5">
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
            <Users className="w-4 h-4 text-indigo-600" />
            <span>العملاء المسجلون</span>
          </div>

          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="بحث بالاسم، البريد، الهاتف..."
              className="w-full pr-9 pl-4 py-2 text-sm rounded-lg border border-gray-200 bg-gray-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-600"
            />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-right admin-table">
              <thead>
                <tr>
                  <th>العميل</th>
                  <th>البريد الإلكتروني</th>
                  <th>رقم الهاتف</th>
                  <th>تاريخ التسجيل</th>
                  <th>عدد الطلبات</th>
                  <th>إجمالي الإنفاق</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-gray-500">
                      جاري تحميل بيانات العملاء...
                    </td>
                  </tr>
                ) : customers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-gray-500">
                      لا يوجد عملاء مطابقون للبحث
                    </td>
                  </tr>
                ) : (
                  customers.map((c) => (
                    <tr key={c.id} className="hover:bg-gray-50/70">
                      <td className="font-semibold text-gray-900">{c.fullName}</td>
                      <td className="text-gray-600">
                        <span className="inline-flex items-center gap-1.5" dir="ltr">
                          <Mail className="w-3.5 h-3.5 text-gray-400" />
                          {c.email}
                        </span>
                      </td>
                      <td className="font-mono text-gray-600" dir="ltr">
                        <span className="inline-flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 text-gray-400" />
                          {c.phone || '—'}
                        </span>
                      </td>
                      <td className="text-gray-500 text-xs">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-gray-400" />
                          {new Date(c.createdAt).toLocaleDateString('ar-EG')}
                        </span>
                      </td>
                      <td>
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700">
                          <ShoppingBag className="w-3 h-3" />
                          {c.ordersCount}
                        </span>
                      </td>
                      <td className="font-mono font-bold text-emerald-700">
                        {c.totalSpent} ج.م
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {pagination.totalPages > 1 && (
            <div className="px-4 py-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-600">
              <span>
                صفحة {pagination.page} من {pagination.totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  disabled={pagination.page <= 1}
                  onClick={() => fetchCustomers(pagination.page - 1)}
                  className="px-3 py-1.5 rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-gray-50"
                >
                  السابق
                </button>
                <button
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => fetchCustomers(pagination.page + 1)}
                  className="px-3 py-1.5 rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-gray-50"
                >
                  التالي
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
