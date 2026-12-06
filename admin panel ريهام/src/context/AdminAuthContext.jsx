import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { adminAuthService, ADMIN_STORAGE_KEYS } from '../services/adminAuthService';

const AdminAuthContext = createContext(null);

export function AdminAuthProvider({ children }) {
  const [adminUser, setAdminUser] = useState(null);
  const [adminToken, setAdminToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const clearLocalAdminSession = useCallback(() => {
    setAdminUser(null);
    setAdminToken(null);
    adminAuthService.clearAdminSession();
  }, []);

  // Hydrate and verify admin session against /api/v1/auth/admin/me on mount
  useEffect(() => {
    let active = true;

    async function hydrateAdminSession() {
      try {
        const session = adminAuthService.getCurrentAdminSession();
        if (!session?.token) {
          if (active) setIsLoading(false);
          return;
        }

        if (active) {
          setAdminUser(session.admin);
          setAdminToken(session.token);
        }

        const freshAdmin = await adminAuthService.getMe();
        if (active && freshAdmin && (freshAdmin.role === 'admin' || freshAdmin.role === 'super_admin')) {
          setAdminUser(freshAdmin);
          const isRemembered = localStorage.getItem(ADMIN_STORAGE_KEYS.REMEMBER) === 'true';
          const storage = isRemembered ? localStorage : sessionStorage;
          storage.setItem(ADMIN_STORAGE_KEYS.SESSION_USER, JSON.stringify(freshAdmin));
        } else if (active) {
          clearLocalAdminSession();
        }
      } catch (err) {
        if (active && (err.status === 401 || err.status === 403)) {
          clearLocalAdminSession();
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }

    hydrateAdminSession();

    const handleExpired = () => clearLocalAdminSession();
    window.addEventListener('reham:admin-auth-expired', handleExpired);

    return () => {
      active = false;
      window.removeEventListener('reham:admin-auth-expired', handleExpired);
    };
  }, [clearLocalAdminSession]);

  const adminLogin = async ({ email, password, rememberMe = true }) => {
    const res = await adminAuthService.login({ email, password, rememberMe });
    if (res.success && res.admin) {
      setAdminUser(res.admin);
      setAdminToken(res.token);

      const storage = rememberMe ? localStorage : sessionStorage;
      const otherStorage = rememberMe ? sessionStorage : localStorage;
      otherStorage.removeItem(ADMIN_STORAGE_KEYS.SESSION_USER);
      otherStorage.removeItem(ADMIN_STORAGE_KEYS.SESSION_TOKEN);

      storage.setItem(ADMIN_STORAGE_KEYS.SESSION_USER, JSON.stringify(res.admin));
      storage.setItem(ADMIN_STORAGE_KEYS.SESSION_TOKEN, res.token);
      localStorage.setItem(ADMIN_STORAGE_KEYS.REMEMBER, rememberMe ? 'true' : 'false');
    }
    return res;
  };

  const adminRegister = async ({ fullName, email, password, inviteCode }) => {
    const res = await adminAuthService.register({ fullName, email, password, inviteCode });
    if (res.success && res.admin) {
      setAdminUser(res.admin);
      setAdminToken(res.token);

      localStorage.setItem(ADMIN_STORAGE_KEYS.SESSION_USER, JSON.stringify(res.admin));
      localStorage.setItem(ADMIN_STORAGE_KEYS.SESSION_TOKEN, res.token);
      localStorage.setItem(ADMIN_STORAGE_KEYS.REMEMBER, 'true');
    }
    return res;
  };

  const adminLogout = async () => {
    await adminAuthService.logout();
    clearLocalAdminSession();
  };

  const verifyInvitationCode = async (code) => {
    return await adminAuthService.verifyInvitationCode(code);
  };

  const requestAdminPasswordReset = async (email) => {
    return await adminAuthService.forgotPassword(email);
  };

  const resetAdminPassword = async (payload) => {
    return await adminAuthService.resetPassword(payload);
  };

  const isAdminAuthenticated = Boolean(
    adminUser && adminToken && (adminUser.role === 'admin' || adminUser.role === 'super_admin')
  );

  return (
    <AdminAuthContext.Provider
      value={{
        adminUser,
        adminToken,
        isAdminAuthenticated,
        isSuperAdmin: adminUser?.role === 'super_admin',
        isLoading,
        adminLogin,
        adminRegister,
        adminLogout,
        verifyInvitationCode,
        requestAdminPasswordReset,
        resetAdminPassword
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error('useAdminAuth must be used within an AdminAuthProvider');
  }
  return ctx;
}
