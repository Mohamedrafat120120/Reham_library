import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAdminAuth } from './AdminAuthContext';
import { adminProductsApi } from '../services/api/products.api';
import { adminCategoriesApi } from '../services/api/categories.api';
import { adminOrdersApi } from '../services/api/orders.api';
import { adminCouponsApi } from '../services/api/coupons.api';
import { adminReviewsApi } from '../services/api/reviews.api';
import { adminSettingsApi } from '../services/api/settings.api';

const AdminContext = createContext();

export function AdminProvider({ children }) {
  const { isAdminAuthenticated } = useAdminAuth();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [storeSettings, setStoreSettings] = useState(null);
  const [isDataLoading, setIsDataLoading] = useState(false);
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random().toString(36).substring(2, 6);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const refreshAdminData = useCallback(async () => {
    if (!isAdminAuthenticated) {
      setProducts([]);
      setCategories([]);
      setOrders([]);
      setCoupons([]);
      setReviews([]);
      setStoreSettings(null);
      return;
    }

    setIsDataLoading(true);
    try {
      const [prodRes, catRes, ordRes, cpnRes, revRes, setRes] = await Promise.allSettled([
        adminProductsApi.list({ limit: 100 }),
        adminCategoriesApi.list({ includeInactive: true }),
        adminOrdersApi.list({ limit: 100 }),
        adminCouponsApi.list({ limit: 100 }),
        adminReviewsApi.list({ limit: 100 }),
        adminSettingsApi.get()
      ]);

      if (prodRes.status === 'fulfilled') {
        setProducts(prodRes.value.data?.products || prodRes.value.products || []);
      }
      if (catRes.status === 'fulfilled') {
        setCategories(catRes.value.data?.categories || catRes.value.categories || []);
      }
      if (ordRes.status === 'fulfilled') {
        setOrders(ordRes.value.orders || ordRes.value.data?.orders || []);
      }
      if (cpnRes.status === 'fulfilled') {
        setCoupons(cpnRes.value.coupons || cpnRes.value.data?.coupons || []);
      }
      if (revRes.status === 'fulfilled') {
        setReviews(revRes.value.reviews || revRes.value.data?.reviews || []);
      }
      if (setRes.status === 'fulfilled') {
        setStoreSettings(setRes.value.data?.settings || null);
      }
    } catch (err) {
      console.warn('Failed to load admin data:', err.message);
    } finally {
      setIsDataLoading(false);
    }
  }, [isAdminAuthenticated]);

  useEffect(() => {
    refreshAdminData();
  }, [refreshAdminData]);

  // 4. Products Management
  const addProduct = async (productData) => {
    try {
      const res = await adminProductsApi.create({
        ...productData,
        price: Number(productData.price) || 0,
        discountPrice: productData.discountPrice ? Number(productData.discountPrice) : null,
        stockQuantity: Number(productData.stockQuantity) || 0,
        images:
          Array.isArray(productData.images) && productData.images.length > 0
            ? productData.images
            : productData.image
            ? [productData.image]
            : []
      });
      const created = res.data?.product;
      if (created) {
        setProducts((prev) => [created, ...prev]);
      }
      showToast('تمت إضافة المنتج بنجاح');
      return created;
    } catch (err) {
      showToast(err.message || 'تعذر إضافة المنتج', 'error');
      throw err;
    }
  };

  const updateProduct = async (id, updatedData) => {
    try {
      const payload = { ...updatedData };
      if (payload.price !== undefined) payload.price = Number(payload.price);
      if (payload.discountPrice !== undefined) {
        payload.discountPrice = payload.discountPrice === '' || payload.discountPrice === null
          ? null
          : Number(payload.discountPrice);
      }
      if (payload.stockQuantity !== undefined) {
        payload.stockQuantity = Number(payload.stockQuantity);
      }
      const res = await adminProductsApi.update(id, payload);
      const updated = res.data?.product;
      if (updated) {
        setProducts((prev) => prev.map((p) => (p.id === id || p._id === id ? updated : p)));
      }
      showToast('تم تحديث بيانات المنتج بنجاح');
      return updated;
    } catch (err) {
      showToast(err.message || 'تعذر تحديث المنتج', 'error');
      throw err;
    }
  };

  const deleteProduct = async (id) => {
    try {
      await adminProductsApi.remove(id);
      setProducts((prev) => prev.filter((p) => p.id !== id && p._id !== id));
      showToast('تم حذف المنتج بنجاح', 'info');
    } catch (err) {
      showToast(err.message || 'تعذر حذف المنتج', 'error');
    }
  };

  // 5. Categories Management
  const addCategory = async (categoryData) => {
    try {
      const res = await adminCategoriesApi.create(categoryData);
      const created = res.data?.category;
      if (created) {
        setCategories((prev) => [...prev, created]);
      }
      showToast('تم إنشاء القسم الجديد بنجاح');
      return created;
    } catch (err) {
      showToast(err.message || 'تعذر إنشاء القسم', 'error');
      throw err;
    }
  };

  const updateCategory = async (id, updatedData) => {
    try {
      const res = await adminCategoriesApi.update(id, updatedData);
      const updated = res.data?.category;
      if (updated) {
        setCategories((prev) => prev.map((cat) => (cat.id === id || cat._id === id ? updated : cat)));
      }
      showToast('تم تعديل بيانات القسم بنجاح');
      return updated;
    } catch (err) {
      showToast(err.message || 'تعذر تحديث القسم', 'error');
      throw err;
    }
  };

  const deleteCategory = async (id) => {
    try {
      await adminCategoriesApi.remove(id);
      setCategories((prev) => prev.filter((c) => c.id !== id && c._id !== id));
      showToast('تم حذف القسم بنجاح', 'info');
    } catch (err) {
      showToast(err.message || 'لا يمكن حذف القسم لوجود منتجات مرتبطة به', 'error');
    }
  };

  // 6. Orders Management
  const updateOrderStatus = async (orderId, newStatus, note = '') => {
    const normalizedStatus = String(newStatus || '').trim().toLowerCase();
    try {
      const res = await adminOrdersApi.updateStatus(orderId, normalizedStatus, note);
      const updated = res.data?.order;
      if (updated) {
        setOrders((prev) =>
          prev.map((o) =>
            o.id === orderId || o._id === orderId || o.orderId === orderId || o.orderNumber === orderId
              ? updated
              : o
          )
        );
      }
      showToast(`تم تحديث حالة الطلب إلى "${normalizedStatus}" بنجاح`);
      return updated;
    } catch (err) {
      showToast(err.message || 'تعذر تحديث حالة الطلب', 'error');
    }
  };

  const updatePaymentStatus = async (orderId, paymentStatus, opts = {}) => {
    try {
      const res = await adminOrdersApi.updatePaymentStatus(orderId, paymentStatus, opts);
      const updated = res.data?.order;
      if (updated) {
        setOrders((prev) =>
          prev.map((o) =>
            o.id === orderId || o._id === orderId || o.orderId === orderId || o.orderNumber === orderId
              ? updated
              : o
          )
        );
      }
      showToast('تم تحديث حالة الدفع بنجاح');
      return updated;
    } catch (err) {
      showToast(err.message || 'تعذر تحديث حالة الدفع', 'error');
    }
  };

  const deleteOrder = async (orderId) => {
    await updateOrderStatus(orderId, 'cancelled', 'إلغاء بواسطة الإدارة');
  };

  // 7. Coupons, Reviews & Settings helpers
  const moderateReview = async (reviewId, status) => {
    try {
      const res = await adminReviewsApi.updateStatus(reviewId, status);
      const updated = res.data?.review;
      if (updated) {
        setReviews((prev) => prev.map((r) => (r.id === reviewId ? updated : r)));
      }
      showToast('تم تحديث حالة المراجعة بنجاح');
      return updated;
    } catch (err) {
      showToast(err.message || 'تعذر تحديث المراجعة', 'error');
    }
  };

  const deleteReview = async (reviewId) => {
    try {
      await adminReviewsApi.remove(reviewId);
      setReviews((prev) => prev.filter((r) => r.id !== reviewId));
      showToast('تم حذف المراجعة بنجاح', 'info');
    } catch (err) {
      showToast(err.message || 'تعذر حذف المراجعة', 'error');
    }
  };

  const updateStoreSettings = async (payload) => {
    try {
      const res = await adminSettingsApi.update(payload);
      const updated = res.data?.settings;
      if (updated) setStoreSettings(updated);
      showToast('تم تحديث إعدادات المتجر بنجاح');
      return updated;
    } catch (err) {
      showToast(err.message || 'تعذر تحديث إعدادات المتجر', 'error');
      throw err;
    }
  };

  // 8. Derived Dashboard Metrics
  const uniqueCustomers = new Set(
    orders.map((o) => o.phone?.trim() || o.customerName?.trim()).filter(Boolean)
  );

  const stats = {
    totalProducts: products.length,
    totalOrders: orders.length,
    totalCustomers: uniqueCustomers.size,
    pendingOrders: orders.filter((o) => (o.status || '').toLowerCase() === 'pending').length,
    lowStockProducts: products.filter((p) => p.trackInventory !== false && Number(p.stockQuantity) <= (p.lowStockThreshold ?? 5)).length
  };

  const value = {
    products,
    categories,
    orders,
    coupons,
    reviews,
    storeSettings,
    isDataLoading,
    stats,
    toasts,
    showToast,
    addToast: showToast,
    removeToast,
    resetToDefaults: refreshAdminData,
    refreshAdminData,
    addProduct,
    updateProduct,
    deleteProduct,
    addCategory,
    updateCategory,
    deleteCategory,
    updateOrderStatus,
    updatePaymentStatus,
    deleteOrder,
    moderateReview,
    deleteReview,
    updateStoreSettings
  };

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}

export function useAdmin() {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdmin must be used within an AdminProvider');
  }
  return context;
}
