import React, { useState } from 'react';
import { Star, Trash2, CheckCircle2, EyeOff, XCircle } from 'lucide-react';
import { Header } from '../components/common/Header';
import { useAdmin } from '../context/AdminContext';

export function ReviewsPage({ onOpenSidebar }) {
  const { reviews, moderateReview, deleteReview } = useAdmin();
  const [statusFilter, setStatusFilter] = useState('all');

  const filtered = reviews.filter((r) => statusFilter === 'all' || r.status === statusFilter);

  const statusBadge = (status) => {
    switch (status) {
      case 'approved':
        return 'bg-emerald-50 text-emerald-700';
      case 'hidden':
        return 'bg-amber-50 text-amber-700';
      case 'rejected':
        return 'bg-rose-50 text-rose-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header
        title="إدارة التقييمات"
        subtitle={`مراجعة واعتماد تقييمات العملاء (${reviews.length} تقييم)`}
        onOpenSidebar={onOpenSidebar}
      />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-5">
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs flex flex-wrap gap-2">
          {['all', 'approved', 'pending', 'hidden', 'rejected'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                statusFilter === st ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {st === 'all' ? 'الكل' : st === 'approved' ? 'معتمد' : st === 'pending' ? 'معلق' : st === 'hidden' ? 'مخفي' : 'مرفوض'}
            </button>
          ))}
        </div>

        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-right admin-table">
              <thead>
                <tr>
                  <th>المنتج</th>
                  <th>العميل</th>
                  <th>التقييم</th>
                  <th>التعليق</th>
                  <th>الحالة</th>
                  <th className="text-center">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-gray-500">
                      لا توجد تقييمات مطابقة
                    </td>
                  </tr>
                ) : (
                  filtered.map((r) => (
                    <tr key={r.id} className="hover:bg-gray-50/70">
                      <td className="font-semibold text-gray-900">
                        {r.product?.name || 'منتج'}
                      </td>
                      <td className="text-gray-700">
                        <div>{r.userName}</div>
                        {r.isVerifiedPurchase && (
                          <span className="text-[11px] text-emerald-600 font-semibold">شراء موثق</span>
                        )}
                      </td>
                      <td>
                        <span className="inline-flex items-center gap-1 font-mono font-bold text-amber-600">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          {r.rating}/5
                        </span>
                      </td>
                      <td className="max-w-xs text-gray-600 text-xs">{r.comment}</td>
                      <td>
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${statusBadge(r.status)}`}>
                          {r.status}
                        </span>
                      </td>
                      <td>
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => moderateReview(r.id, 'approved')}
                            className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50"
                            title="اعتماد"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moderateReview(r.id, 'hidden')}
                            className="p-1.5 rounded-lg text-amber-600 hover:bg-amber-50"
                            title="إخفاء"
                          >
                            <EyeOff className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moderateReview(r.id, 'rejected')}
                            className="p-1.5 rounded-lg text-gray-600 hover:bg-gray-100"
                            title="رفض"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (window.confirm('حذف هذا التقييم نهائياً؟')) deleteReview(r.id);
                            }}
                            className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                            title="حذف"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
