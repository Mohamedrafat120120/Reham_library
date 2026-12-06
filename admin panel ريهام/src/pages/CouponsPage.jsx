import React, { useState } from 'react';
import { Tag, Plus, Trash2, CheckCircle2, XCircle, Search } from 'lucide-react';
import { Header } from '../components/common/Header';
import { useAdmin } from '../context/AdminContext';
import { adminCouponsApi } from '../services/api/coupons.api';

export function CouponsPage({ onOpenSidebar }) {
  const { coupons, refreshAdminData, showToast } = useAdmin();
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    code: '',
    description: '',
    discountType: 'percentage',
    discountValue: 10,
    minOrderAmount: 0,
    maxDiscountAmount: '',
    usageLimit: '',
    perUserLimit: 1,
    expiresAt: ''
  });

  const filtered = coupons.filter((c) => {
    const q = search.trim().toLowerCase();
    return !q || c.code?.toLowerCase().includes(q) || c.description?.toLowerCase().includes(q);
  });

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await adminCouponsApi.create({
        code: form.code.trim().toUpperCase(),
        description: form.description.trim(),
        discountType: form.discountType,
        discountValue: Number(form.discountValue),
        minOrderAmount: Number(form.minOrderAmount) || 0,
        maxDiscountAmount: form.maxDiscountAmount ? Number(form.maxDiscountAmount) : null,
        usageLimit: form.usageLimit ? Number(form.usageLimit) : null,
        perUserLimit: Number(form.perUserLimit) || 1,
        expiresAt: new Date(form.expiresAt).toISOString()
      });
      showToast('تم إنشاء كوبون الخصم بنجاح');
      setShowForm(false);
      setForm({
        code: '',
        description: '',
        discountType: 'percentage',
        discountValue: 10,
        minOrderAmount: 0,
        maxDiscountAmount: '',
        usageLimit: '',
        perUserLimit: 1,
        expiresAt: ''
      });
      await refreshAdminData();
    } catch (err) {
      showToast(err.message || 'تعذر إنشاء الكوبون', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (coupon) => {
    try {
      await adminCouponsApi.update(coupon._id, { isActive: !coupon.isActive });
      showToast(coupon.isActive ? 'تم تعطيل الكوبون' : 'تم تفعيل الكوبون');
      await refreshAdminData();
    } catch (err) {
      showToast(err.message || 'تعذر تحديث حالة الكوبون', 'error');
    }
  };

  const handleDelete = async (coupon) => {
    if (!window.confirm(`هل تريد حذف/تعطيل الكوبون "${coupon.code}"؟`)) return;
    try {
      const res = await adminCouponsApi.remove(coupon._id);
      showToast(res.message || 'تم تنفيذ العملية بنجاح', 'info');
      await refreshAdminData();
    } catch (err) {
      showToast(err.message || 'تعذر حذف الكوبون', 'error');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header
        title="الكوبونات والعروض"
        subtitle={`إدارة أكواد الخصم والحدود (${coupons.length} كوبون)`}
        onOpenSidebar={onOpenSidebar}
      />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-5">
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="بحث بكود الخصم..."
              className="w-full pr-9 pl-4 py-2 text-sm rounded-lg border border-gray-200 bg-gray-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold"
          >
            <Plus className="w-4 h-4" />
            <span>{showForm ? 'إغلاق النموذج' : 'إضافة كوبون جديد'}</span>
          </button>
        </div>

        {showForm && (
          <form onSubmit={handleCreate} className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">كود الخصم *</label>
              <input
                required
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                placeholder="REHAM20"
                className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 font-mono uppercase"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">نوع الخصم *</label>
              <select
                value={form.discountType}
                onChange={(e) => setForm({ ...form, discountType: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200"
              >
                <option value="percentage">نسبة مئوية (%)</option>
                <option value="fixed">مبلغ ثابت (ج.م)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">قيمة الخصم *</label>
              <input
                type="number"
                required
                min="1"
                value={form.discountValue}
                onChange={(e) => setForm({ ...form, discountValue: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">الحد الأدنى للطلب (ج.م)</label>
              <input
                type="number"
                min="0"
                value={form.minOrderAmount}
                onChange={(e) => setForm({ ...form, minOrderAmount: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">الحد الأقصى للاستخدام العام</label>
              <input
                type="number"
                min="1"
                placeholder="غير محدود"
                value={form.usageLimit}
                onChange={(e) => setForm({ ...form, usageLimit: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">تاريخ الانتهاء *</label>
              <input
                type="datetime-local"
                required
                value={form.expiresAt}
                onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200"
              />
            </div>

            <div className="sm:col-span-3 flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold"
              >
                {submitting ? 'جاري الحفظ...' : 'حفظ الكوبون'}
              </button>
            </div>
          </form>
        )}

        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-right admin-table">
              <thead>
                <tr>
                  <th>الكود</th>
                  <th>الخصم</th>
                  <th>الحد الأدنى</th>
                  <th>الاستخدام</th>
                  <th>تاريخ الانتهاء</th>
                  <th>الحالة</th>
                  <th className="text-center">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-gray-500">
                      لا توجد كوبونات حالياً
                    </td>
                  </tr>
                ) : (
                  filtered.map((c) => (
                    <tr key={c._id} className="hover:bg-gray-50/70">
                      <td className="font-mono font-bold text-indigo-700">
                        <span className="inline-flex items-center gap-1.5">
                          <Tag className="w-3.5 h-3.5" />
                          {c.code}
                        </span>
                      </td>
                      <td className="font-semibold">
                        {c.discountType === 'percentage' ? `${c.discountValue}%` : `${c.discountValue} ج.م`}
                      </td>
                      <td className="font-mono text-gray-600">{c.minOrderAmount || 0} ج.م</td>
                      <td className="font-mono text-gray-600">
                        {c.usedCount || 0} / {c.usageLimit ?? '∞'}
                      </td>
                      <td className="text-xs text-gray-500">
                        {new Date(c.expiresAt).toLocaleDateString('ar-EG')}
                      </td>
                      <td>
                        <button
                          type="button"
                          onClick={() => handleToggleActive(c)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
                            c.isActive
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {c.isActive ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                          <span>{c.isActive ? 'مفعل' : 'معطل'}</span>
                        </button>
                      </td>
                      <td className="text-center">
                        <button
                          type="button"
                          onClick={() => handleDelete(c)}
                          className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                          title="حذف / تعطيل"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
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
