import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useToast } from './ToastContext';
import { useAuth } from './AuthContext';
import { wishlistApi } from '../services/api/wishlist.api';

const WishlistContext = createContext(null);

export const WishlistProvider = ({ children }) => {
  const { addToast } = useToast();
  const { isAuthenticated, showAuthPrompt } = useAuth();

  const [wishlist, setWishlist] = useState([]);
  const [isWishlistLoading, setIsWishlistLoading] = useState(false);

  const refreshWishlist = useCallback(async () => {
    if (!isAuthenticated) {
      setWishlist([]);
      return;
    }
    setIsWishlistLoading(true);
    try {
      const res = await wishlistApi.getWishlist();
      setWishlist(res.data?.wishlist?.items || []);
    } catch (err) {
      console.warn('Failed to load wishlist:', err.message);
    } finally {
      setIsWishlistLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshWishlist();
  }, [refreshWishlist]);

  const toggleWishlist = async (book) => {
    if (!isAuthenticated) {
      showAuthPrompt({
        title: 'تسجيل الدخول مطلوب لقائمة المفضلة',
        message: `لحفظ "${book.title || book.name}" في قائمة المفضلة والرجوع إليها في أي وقت، يرجى تسجيل الدخول أولاً.`,
        redirectTo: window.location.pathname
      });
      return false;
    }

    const productId = book.id || book._id;
    const exists = wishlist.some((b) => String(b.id || b.productId) === String(productId));

    try {
      if (exists) {
        const res = await wishlistApi.removeItem(productId);
        setWishlist(res.data?.wishlist?.items || []);
        addToast(`تمت إزالة "${book.title || book.name}" من المفضلة`, 'info');
      } else {
        const res = await wishlistApi.addItem(productId);
        setWishlist(res.data?.wishlist?.items || []);
        addToast(`تمت إضافة "${book.title || book.name}" إلى قائمة المفضلة ❤️`, 'success');
      }
      return true;
    } catch (err) {
      addToast(err.message || 'تعذر تحديث قائمة المفضلة', 'error');
      return false;
    }
  };

  const moveToCart = async (productId, quantity = 1) => {
    if (!isAuthenticated) return { success: false };
    try {
      const res = await wishlistApi.moveToCart(productId, quantity);
      setWishlist(res.data?.wishlist?.items || []);
      addToast('تم نقل المنتج إلى سلة المشتريات بنجاح', 'success');
      return { success: true, cart: res.data?.cart };
    } catch (err) {
      addToast(err.message || 'تعذر نقل المنتج إلى السلة', 'error');
      return { success: false, message: err.message };
    }
  };

  const isInWishlist = (bookId) => {
    return wishlist.some((b) => String(b.id || b.productId) === String(bookId));
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        toggleWishlist,
        moveToCart,
        refreshWishlist,
        isInWishlist,
        totalWishlist: wishlist.length,
        isWishlistLoading
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const ctx = useContext(WishlistContext);
  if (!ctx) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return ctx;
};
