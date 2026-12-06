import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../services/authService';
import {
  STORE_USER_KEY,
  STORE_TOKEN_KEY,
  STORE_REMEMBER_KEY
} from '../services/api/apiClient';
import { useToast } from './ToastContext';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const { addToast } = useToast();
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const [authPrompt, setAuthPrompt] = useState({
    isOpen: false,
    title: '',
    message: '',
    redirectTo: '/cart'
  });

  const clearLocalSession = useCallback(() => {
    setUser(null);
    setToken(null);
    try {
      localStorage.removeItem(STORE_USER_KEY);
      localStorage.removeItem(STORE_TOKEN_KEY);
      localStorage.removeItem(STORE_REMEMBER_KEY);
      sessionStorage.removeItem(STORE_USER_KEY);
      sessionStorage.removeItem(STORE_TOKEN_KEY);
    } catch (e) {
      console.warn('Failed to clear auth storage', e);
    }
  }, []);

  // Hydrate & verify authenticated session against /api/v1/auth/me on mount
  useEffect(() => {
    let active = true;

    async function hydrateSession() {
      try {
        const storedToken =
          sessionStorage.getItem(STORE_TOKEN_KEY) || localStorage.getItem(STORE_TOKEN_KEY);
        const storedUser =
          sessionStorage.getItem(STORE_USER_KEY) || localStorage.getItem(STORE_USER_KEY);

        if (!storedToken) {
          if (active) setIsLoading(false);
          return;
        }

        if (storedUser && active) {
          setUser(JSON.parse(storedUser));
          setToken(storedToken);
        }

        // Verify token with backend
        const freshUser = await authService.getProfile();
        if (active && freshUser) {
          setUser(freshUser);
          setToken(storedToken);
          const isRemembered = localStorage.getItem(STORE_REMEMBER_KEY) === 'true';
          const storage = isRemembered ? localStorage : sessionStorage;
          storage.setItem(STORE_USER_KEY, JSON.stringify(freshUser));
        }
      } catch (err) {
        if (active && (err.status === 401 || err.status === 403)) {
          clearLocalSession();
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }

    hydrateSession();

    const handleExpired = () => {
      clearLocalSession();
      addToast('انتهت صلاحية جلستك، يرجى تسجيل الدخول مجدداً', 'warning');
    };

    window.addEventListener('reham:auth-expired', handleExpired);
    return () => {
      active = false;
      window.removeEventListener('reham:auth-expired', handleExpired);
    };
  }, [clearLocalSession, addToast]);

  const login = async ({ emailOrPhone, password, rememberMe = true }) => {
    const res = await authService.login({ emailOrPhone, password, rememberMe });
    if (res.success) {
      setUser(res.user);
      setToken(res.token);

      const storage = rememberMe ? localStorage : sessionStorage;
      const otherStorage = rememberMe ? sessionStorage : localStorage;
      otherStorage.removeItem(STORE_USER_KEY);
      otherStorage.removeItem(STORE_TOKEN_KEY);

      storage.setItem(STORE_USER_KEY, JSON.stringify(res.user));
      storage.setItem(STORE_TOKEN_KEY, res.token);
      localStorage.setItem(STORE_REMEMBER_KEY, rememberMe ? 'true' : 'false');
    }
    return res;
  };

  const register = async ({ fullName, email, phone, password }) => {
    const res = await authService.register({ fullName, email, phone, password });
    if (res.success) {
      setUser(res.user);
      setToken(res.token);

      localStorage.setItem(STORE_USER_KEY, JSON.stringify(res.user));
      localStorage.setItem(STORE_TOKEN_KEY, res.token);
      localStorage.setItem(STORE_REMEMBER_KEY, 'true');
    }
    return res;
  };

  const logout = async () => {
    await authService.logout();
    clearLocalSession();
    addToast('تم تسجيل الخروج بنجاح. نتمنى رؤيتك قريباً!', 'info');
  };

  const requestPasswordReset = async (emailOrPhone) => {
    return await authService.forgotPassword(emailOrPhone);
  };

  const resetPassword = async (data) => {
    return await authService.resetPassword(data);
  };

  const updateProfile = async (data) => {
    if (!user) return { success: false, message: 'غير مسجل الدخول' };
    const res = await authService.updateProfile(user.id || user._id, data);
    if (res.success && res.user) {
      setUser(res.user);
      const isRemembered = localStorage.getItem(STORE_REMEMBER_KEY) === 'true';
      const storage = isRemembered ? localStorage : sessionStorage;
      storage.setItem(STORE_USER_KEY, JSON.stringify(res.user));
    }
    return res;
  };

  const changePassword = async (currentPassword, newPassword) => {
    if (!user) return { success: false, message: 'غير مسجل الدخول' };
    const res = await authService.changePassword(user.id || user._id, currentPassword, newPassword);
    if (res.success && res.token) {
      setToken(res.token);
      const isRemembered = localStorage.getItem(STORE_REMEMBER_KEY) === 'true';
      const storage = isRemembered ? localStorage : sessionStorage;
      storage.setItem(STORE_TOKEN_KEY, res.token);
    }
    return res;
  };

  const showAuthPrompt = ({ title, message, redirectTo = '/cart' }) => {
    setAuthPrompt({
      isOpen: true,
      title: title || 'تسجيل الدخول مطلوب',
      message: message || 'يرجى تسجيل الدخول للوصول إلى هذه الميزة ومتابعة التسوق.',
      redirectTo
    });
  };

  const closeAuthPrompt = () => {
    setAuthPrompt((prev) => ({ ...prev, isOpen: false }));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(user && token),
        isLoading,
        login,
        register,
        logout,
        requestPasswordReset,
        resetPassword,
        updateProfile,
        changePassword,
        authPrompt,
        showAuthPrompt,
        closeAuthPrompt
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
};
