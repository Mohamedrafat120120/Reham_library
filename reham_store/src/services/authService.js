import { authApi } from './api/auth.api';

/**
 * Customer Authentication Service Layer (Connected to /api/v1/auth)
 */
export const authService = {
  async login({ emailOrPhone, password, rememberMe = true }) {
    try {
      const res = await authApi.login({ emailOrPhone, password, rememberMe });
      return {
        success: true,
        user: res.data?.user,
        token: res.token,
        rememberMe
      };
    } catch (err) {
      return {
        success: false,
        message: err.message || 'فشل تسجيل الدخول'
      };
    }
  },

  async register({ fullName, email, phone, password }) {
    try {
      const res = await authApi.register({ fullName, email, phone, password });
      return {
        success: true,
        user: res.data?.user,
        token: res.token
      };
    } catch (err) {
      return {
        success: false,
        message: err.message || 'فشل إنشاء الحساب'
      };
    }
  },

  async getProfile() {
    const res = await authApi.getMe();
    return res.data?.user;
  },

  async logout() {
    try {
      await authApi.logout();
    } catch {
      // Clear local session regardless of network failure
    }
  },

  async forgotPassword(emailOrPhone) {
    try {
      const res = await authApi.forgotPassword({ emailOrPhone });
      return {
        success: true,
        message: res.message || 'تم إرسال رمز التحقق بنجاح',
        channel: res.data?.channel
      };
    } catch (err) {
      return {
        success: false,
        message: err.message || 'تعذر إرسال رمز الاستعادة'
      };
    }
  },

  async resetPassword({ emailOrPhone, code, newPassword }) {
    try {
      const res = await authApi.resetPassword({ emailOrPhone, code, newPassword });
      return {
        success: true,
        message: res.message || 'تم تغيير كلمة المرور بنجاح'
      };
    } catch (err) {
      return {
        success: false,
        message: err.message || 'رمز التحقق غير صالح أو منتهي الصلاحية'
      };
    }
  },

  async updateProfile(_userId, data) {
    try {
      const res = await authApi.updateProfile(data);
      return {
        success: true,
        user: res.data?.user,
        message: res.message || 'تم تحديث البيانات بنجاح'
      };
    } catch (err) {
      return {
        success: false,
        message: err.message || 'فشل تحديث الملف الشخصي'
      };
    }
  },

  async changePassword(_userId, currentPassword, newPassword) {
    try {
      const res = await authApi.changePassword({ currentPassword, newPassword });
      return {
        success: true,
        token: res.token,
        message: res.message || 'تم تغيير كلمة المرور بنجاح'
      };
    } catch (err) {
      return {
        success: false,
        message: err.message || 'فشل تغيير كلمة المرور'
      };
    }
  }
};
