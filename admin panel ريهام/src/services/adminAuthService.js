import { adminAuthApi } from './api/adminAuth.api';
import {
  ADMIN_TOKEN_KEY,
  ADMIN_USER_KEY,
  ADMIN_REMEMBER_KEY
} from './api/apiClient';

export const ADMIN_STORAGE_KEYS = {
  SESSION_USER: ADMIN_USER_KEY,
  SESSION_TOKEN: ADMIN_TOKEN_KEY,
  REMEMBER: ADMIN_REMEMBER_KEY
};

/**
 * Admin Authentication Service Layer (Connected to /api/v1/auth/admin)
 */
export const adminAuthService = {
  async login({ email, password, rememberMe = true }) {
    try {
      const res = await adminAuthApi.login({ email, password, rememberMe });
      return {
        success: true,
        admin: res.admin || res.user || res.data?.admin || res.data?.user,
        token: res.token,
        rememberMe
      };
    } catch (err) {
      return {
        success: false,
        isCustomerRejection: Boolean(err.data?.isCustomerRejection),
        message: err.message || 'بيانات الاعتماد غير صحيحة'
      };
    }
  },

  async register({ fullName, email, password, inviteCode }) {
    try {
      const res = await adminAuthApi.register({ fullName, email, password, inviteCode });
      return {
        success: true,
        admin: res.admin || res.user || res.data?.admin || res.data?.user,
        token: res.token
      };
    } catch (err) {
      return {
        success: false,
        message: err.message || 'فشل إنشاء حساب الإدارة'
      };
    }
  },

  async verifyInvitationCode(code) {
    try {
      const res = await adminAuthApi.verifyInvite(code);
      return {
        valid: Boolean(res.valid),
        department: res.department ?? res.data?.department ?? '',
        assignedRole: res.assignedRole ?? res.data?.assignedRole ?? 'admin',
        message: res.message
      };
    } catch (err) {
      return {
        valid: false,
        message: err.message || 'رمز الدعوة غير صالح أو منتهي الصلاحية'
      };
    }
  },

  async forgotPassword(email) {
    try {
      const res = await adminAuthApi.forgotPassword(email);
      return {
        success: true,
        message: res.message || 'تم إرسال رمز استعادة كلمة المرور'
      };
    } catch (err) {
      return {
        success: false,
        message: err.message || 'تعذر إرسال رمز الاستعادة'
      };
    }
  },

  async resetPassword({ email, code, newPassword }) {
    try {
      const res = await adminAuthApi.resetPassword({ email, code, newPassword });
      return {
        success: true,
        message: res.message || 'تم تحديث كلمة المرور بنجاح'
      };
    } catch (err) {
      return {
        success: false,
        message: err.message || 'رمز التحقق غير صالح أو منتهي الصلاحية'
      };
    }
  },

  async getMe() {
    const res = await adminAuthApi.getMe();
    return res.admin || res.user || res.data?.admin || res.data?.user;
  },

  async logout() {
    try {
      await adminAuthApi.logout();
    } catch {
      // Ignore network errors during logout
    }
  },

  getCurrentAdminSession() {
    try {
      const isRemembered = localStorage.getItem(ADMIN_STORAGE_KEYS.REMEMBER) === 'true';
      const storage = isRemembered ? localStorage : sessionStorage;
      const rawUser = storage.getItem(ADMIN_STORAGE_KEYS.SESSION_USER) || localStorage.getItem(ADMIN_STORAGE_KEYS.SESSION_USER);
      const token = storage.getItem(ADMIN_STORAGE_KEYS.SESSION_TOKEN) || localStorage.getItem(ADMIN_STORAGE_KEYS.SESSION_TOKEN);

      if (!rawUser || !token) return null;
      const admin = JSON.parse(rawUser);
      if (admin.role !== 'admin' && admin.role !== 'super_admin') return null;

      return { admin, token };
    } catch {
      return null;
    }
  },

  clearAdminSession() {
    try {
      localStorage.removeItem(ADMIN_STORAGE_KEYS.SESSION_USER);
      localStorage.removeItem(ADMIN_STORAGE_KEYS.SESSION_TOKEN);
      localStorage.removeItem(ADMIN_STORAGE_KEYS.REMEMBER);
      sessionStorage.removeItem(ADMIN_STORAGE_KEYS.SESSION_USER);
      sessionStorage.removeItem(ADMIN_STORAGE_KEYS.SESSION_TOKEN);
    } catch (e) {
      console.warn('Failed to clear admin session', e);
    }
  }
};
