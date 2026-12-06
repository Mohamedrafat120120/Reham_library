import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useToast } from './ToastContext';
import { useAuth } from './AuthContext';
import { cartApi } from '../services/api/cart.api';

const CartContext = createContext(null);

const mapServerCartItems = (serverCart) => {
  if (!serverCart || !Array.isArray(serverCart.items)) return [];
  return serverCart.items.map((item) => ({
    id: item.productId,
    productId: item.productId,
    title: item.product?.title || item.product?.name || 'منتج',
    author: item.product?.author || '',
    price: item.unitPrice ?? item.product?.price ?? 0,
    oldPrice: item.oldPrice ?? item.product?.oldPrice ?? null,
    cover: item.product?.cover || '',
    categoryName: item.product?.categoryName || '',
    stock: item.product?.stockQuantity ?? item.product?.stock ?? 0,
    quantity: item.quantity,
    itemSubtotal: item.itemSubtotal ?? 0,
    isAvailable: item.isAvailable !== false,
    availabilityStatus: item.availabilityStatus || 'available',
    availabilityMessage: item.availabilityMessage || ''
  }));
};

export const CartProvider = ({ children }) => {
  const { addToast } = useToast();
  const { isAuthenticated, showAuthPrompt } = useAuth();

  const [cart, setCart] = useState([]);
  const [subtotal, setSubtotal] = useState(0);
  const [totalItems, setTotalItems] = useState(0);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [totalAfterDiscount, setTotalAfterDiscount] = useState(0);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [hasUnavailableItems, setHasUnavailableItems] = useState(false);
  const [isCartLoading, setIsCartLoading] = useState(false);

  const applyServerCart = useCallback((serverCart) => {
    setCart(mapServerCartItems(serverCart));
    setSubtotal(serverCart?.subtotal ?? 0);
    setTotalItems(serverCart?.totalItems ?? 0);
    setDiscountAmount(serverCart?.discountAmount ?? 0);
    setTotalAfterDiscount(serverCart?.totalAfterDiscount ?? serverCart?.subtotal ?? 0);
    setAppliedCoupon(serverCart?.coupon || null);
    setHasUnavailableItems(Boolean(serverCart?.hasUnavailableItems));
  }, []);

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) {
      applyServerCart(null);
      return;
    }
    setIsCartLoading(true);
    try {
      const res = await cartApi.getCart();
      applyServerCart(res.data?.cart);
    } catch (err) {
      console.warn('Failed to fetch cart:', err.message);
    } finally {
      setIsCartLoading(false);
    }
  }, [isAuthenticated, applyServerCart]);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const addToCart = async (book, quantity = 1, showFeedback = true) => {
    if (!isAuthenticated) {
      showAuthPrompt({
        title: 'تسجيل الدخول مطلوب لإضافة المنتجات',
        message: `لإضافة "${book.title || book.name}" إلى سلة المشتريات ومتابعة الطلب، يرجى تسجيل الدخول إلى حسابك أولاً.`,
        redirectTo: window.location.pathname
      });
      return false;
    }

    try {
      const productId = book.id || book._id;
      const res = await cartApi.addItem(productId, quantity);
      applyServerCart(res.data?.cart);
      if (showFeedback) {
        addToast(`تمت إضافة "${book.title || book.name}" إلى سلة المشتريات`, 'success');
      }
      return true;
    } catch (err) {
      if (showFeedback) {
        addToast(err.message || 'تعذر إضافة المنتج إلى السلة', 'error');
      }
      return false;
    }
  };

  const updateQuantity = async (bookId, newQuantity) => {
    if (!isAuthenticated) {
      showAuthPrompt({
        title: 'تسجيل الدخول مطلوب',
        message: 'يرجى تسجيل الدخول لإجراء تعديلات على سلة المشتريات',
        redirectTo: '/cart'
      });
      return;
    }

    if (newQuantity <= 0) {
      await removeFromCart(bookId);
      return;
    }

    try {
      const res = await cartApi.updateQuantity(bookId, newQuantity);
      applyServerCart(res.data?.cart);
    } catch (err) {
      addToast(err.message || 'تعذر تحديث الكمية', 'warning');
    }
  };

  const removeFromCart = async (bookId, showFeedback = true) => {
    if (!isAuthenticated) return;

    const existing = cart.find((i) => String(i.id) === String(bookId));
    try {
      const res = await cartApi.removeItem(bookId);
      applyServerCart(res.data?.cart);
      if (existing && showFeedback) {
        addToast(`تم حذف "${existing.title}" من السلة`, 'info');
      }
    } catch (err) {
      if (showFeedback) {
        addToast(err.message || 'تعذر حذف المنتج من السلة', 'error');
      }
    }
  };

  const clearCart = async () => {
    if (!isAuthenticated) {
      applyServerCart(null);
      return;
    }
    try {
      const res = await cartApi.clearCart();
      applyServerCart(res.data?.cart);
    } catch (err) {
      addToast(err.message || 'تعذر تفريغ السلة', 'error');
    }
  };

  const applyCoupon = async (code) => {
    if (!isAuthenticated) {
      showAuthPrompt({
        title: 'تسجيل الدخول مطلوب',
        message: 'يرجى تسجيل الدخول لتطبيق كوبون الخصم',
        redirectTo: '/cart'
      });
      return { success: false };
    }
    try {
      const res = await cartApi.applyCoupon(code);
      applyServerCart(res.data?.cart);
      return { success: true, cart: res.data?.cart };
    } catch (err) {
      return { success: false, message: err.message || 'كود الخصم غير صالح' };
    }
  };

  const removeCoupon = async () => {
    if (!isAuthenticated) return;
    try {
      const res = await cartApi.removeCoupon();
      applyServerCart(res.data?.cart);
    } catch (err) {
      addToast(err.message || 'تعذر إزالة الكوبون', 'error');
    }
  };

  const isInCart = (bookId) => cart.some((item) => String(item.id) === String(bookId));

  const getItemQuantity = (bookId) => {
    const item = cart.find((i) => String(i.id) === String(bookId));
    return item ? item.quantity : 0;
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        applyCoupon,
        removeCoupon,
        refreshCart,
        isInCart,
        getItemQuantity,
        totalItems,
        subtotal,
        discountAmount,
        totalAfterDiscount,
        appliedCoupon,
        hasUnavailableItems,
        isCartLoading
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
};
