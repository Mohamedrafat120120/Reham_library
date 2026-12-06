import React, { useState, useEffect } from 'react';
import { Save, ShieldAlert } from 'lucide-react';
import { Header } from '../components/common/Header';
import { useAdmin } from '../context/AdminContext';
import { useAdminAuth } from '../context/AdminAuthContext';

export function SettingsPage({ onOpenSidebar }) {
  const { storeSettings, updateStoreSettings } = useAdmin();
  const { isSuperAdmin } = useAdminAuth();
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    storeName: '',
    storeEnglishName: '',
    slogan: '',
    supportPhone: '',
    email: '',
    address: '',
    bannerActive: true,
    bannerTitle: '',
    defaultFee: 45,
    freeShippingThreshold: 500,
    cashOnDeliveryEnabled: false,
    instaPayUsername: ''
  });

  useEffect(() => {
    if (storeSettings) {
      setForm({
        storeName: storeSettings.storeName || '',
        storeEnglishName: storeSettings.storeEnglishName || '',
        slogan: storeSettings.slogan || '',
        supportPhone: storeSettings.contact?.supportPhone || '',
        email: storeSettings.contact?.email || '',
        address: storeSettings.contact?.address || '',
        bannerActive: Boolean(storeSettings.specialOfferBanner?.isActive),
        bannerTitle: storeSettings.specialOfferBanner?.title || '',
        defaultFee: storeSettings.shipping?.defaultFee ?? 45,
        freeShippingThreshold: storeSettings.shipping?.freeShippingThreshold ?? 500,
        cashOnDeliveryEnabled: Boolean(storeSettings.cashOnDeliveryEnabled),
        instaPayUsername: storeSettings.instaPay?.username || ''
      });
    }
  }, [storeSettings]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        storeName: form.storeName,
        storeEnglishName: form.storeEnglishName,
        slogan: form.slogan,
        contact: {
          supportPhone: form.supportPhone,
          email: form.email,
          address: form.address
        },
        specialOfferBanner: {
          isActive: form.bannerActive,
          title: form.bannerTitle
        }
      };

      if (isSuperAdmin) {
        payload.cashOnDeliveryEnabled = form.cashOnDeliveryEnabled;
        payload.shipping = {
          defaultFee: Number(form.defaultFee),
          freeShippingThreshold: Number(form.freeShippingThreshold)
        };
        payload.instaPay = {
          username: form.instaPayUsername
        };
      }

      await updateStoreSettings(payload);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header
        title="إعدادات المتجر"
        subtitle="إدارة بيانات المتجر، الشحن، الدفع، والبانر الترويجي"
        onOpenSidebar={onOpenSidebar}
      />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-4xl w-full mx-auto">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-xs space-y-4">
            <h2 className="text-base font-bold text-gray-900">البيانات العامة والتواصل</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">اسم المتجر</label>
                <input
                  value={form.storeName}
                  onChange={(e) => setForm({ ...form, storeName: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">الاسم الإنجليزي</label>
                <input
                  value={form.storeEnglishName}
                  onChange={(e) => setForm({ ...form, storeEnglishName: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">هاتف الدعم</label>
                <input
                  value={form.supportPhone}
                  onChange={(e) => setForm({ ...form, supportPhone: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200"
                  dir="ltr"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">البريد الإلكتروني</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200"
                  dir="ltr"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">العنوان</label>
              <input
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200"
              />
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-xs space-y-4">
            <h2 className="text-base font-bold text-gray-900">البانر الترويجي</h2>
            <label className="inline-flex items-center gap-2 text-sm font-medium text-gray-700">
              <input
                type="checkbox"
                checked={form.bannerActive}
                onChange={(e) => setForm({ ...form, bannerActive: e.target.checked })}
                className="rounded border-gray-300"
              />
              <span>تفعيل البانر الترويجي في المتجر</span>
            </label>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">عنوان البانر</label>
              <input
                value={form.bannerTitle}
                onChange={(e) => setForm({ ...form, bannerTitle: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200"
              />
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-gray-900">إعدادات الشحن والدفع</h2>
              {!isSuperAdmin && (
                <span className="inline-flex items-center gap-1 text-xs text-amber-700 bg-amber-50 px-2.5 py-1 rounded-lg">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  مقتصر على المدير العام (Super Admin)
                </span>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">رسوم الشحن الافتراضية (ج.م)</label>
                <input
                  type="number"
                  min="0"
                  disabled={!isSuperAdmin}
                  value={form.defaultFee}
                  onChange={(e) => setForm({ ...form, defaultFee: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 disabled:bg-gray-100"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">حد الشحن المجاني (ج.م)</label>
                <input
                  type="number"
                  min="0"
                  disabled={!isSuperAdmin}
                  value={form.freeShippingThreshold}
                  onChange={(e) => setForm({ ...form, freeShippingThreshold: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 disabled:bg-gray-100"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">حساب InstaPay</label>
                <input
                  disabled={!isSuperAdmin}
                  value={form.instaPayUsername}
                  onChange={(e) => setForm({ ...form, instaPayUsername: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 disabled:bg-gray-100"
                  dir="ltr"
                />
              </div>
            </div>
            <label className="inline-flex items-center gap-2 text-sm font-medium text-gray-700">
              <input
                type="checkbox"
                disabled={!isSuperAdmin}
                checked={form.cashOnDeliveryEnabled}
                onChange={(e) => setForm({ ...form, cashOnDeliveryEnabled: e.target.checked })}
                className="rounded border-gray-300"
              />
              <span>تفعيل الدفع عند الاستلام (Cash on Delivery)</span>
            </label>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm shadow-xs"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'جاري الحفظ...' : 'حفظ الإعدادات'}</span>
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
