/**
 * Centralized Admin Panel API Client
 *
 * Uses VITE_API_URL from import.meta.env (default: http://localhost:5000/api/v1)
 * Strictly isolated from Customer Storefront storage keys.
 */

const RAW_BASE_URL = import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '' : 'http://localhost:5000/api/v1');
if (import.meta.env.PROD && !RAW_BASE_URL) {
  console.error('[AdminPanel] VITE_API_URL is missing in production build.');
}
const BASE_URL = RAW_BASE_URL.replace(/\/+$/, '');

export const ADMIN_TOKEN_KEY = 'reham_admin_session_token_v1';
export const ADMIN_USER_KEY = 'reham_admin_session_user_v1';
export const ADMIN_REMEMBER_KEY = 'reham_admin_session_remember_v1';

export function getStoredAdminToken() {
  try {
    return sessionStorage.getItem(ADMIN_TOKEN_KEY) || localStorage.getItem(ADMIN_TOKEN_KEY) || null;
  } catch {
    return null;
  }
}

export class AdminApiError extends Error {
  constructor(message, status, data = null) {
    super(message);
    this.name = 'AdminApiError';
    this.status = status;
    this.data = data;
  }
}

function mapHttpErrorMessage(status, serverMessage) {
  if (serverMessage) return serverMessage;
  switch (status) {
    case 400:
      return 'البيانات المرسلة غير صالحة، يرجى المراجعة';
    case 401:
      return 'انتهت صلاحية جلسة الإدارة، يرجى إعادة تسجيل الدخول';
    case 403:
      return 'ليس لديك صلاحيات كافية لتنفيذ هذا الإجراء';
    case 404:
      return 'العنصر المطلوب غير موجود';
    case 409:
      return 'يوجد تعارض في البيانات (مكرر بالفعل)';
    case 429:
      return 'طلبات كثيرة جداً، يرجى الانتظار قليلاً';
    case 500:
    default:
      return 'حدث خطأ في الخادم، يرجى المحاولة لاحقاً';
  }
}

export async function adminApiRequest(endpoint, { method = 'GET', body, params, headers = {}, skipAuth = false } = {}) {
  const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  let url = `${BASE_URL}${path}`;

  if (params && typeof params === 'object') {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '' && val !== 'all') {
        searchParams.append(key, String(val));
      }
    });
    const qs = searchParams.toString();
    if (qs) url += `?${qs}`;
  }

  const reqHeaders = {
    'Content-Type': 'application/json',
    ...headers
  };

  const token = !skipAuth ? getStoredAdminToken() : null;
  if (token) {
    reqHeaders.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(url, {
      method,
      headers: reqHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined
    });
  } catch {
    throw new AdminApiError('تعذر الاتصال بخادم الإدارة، يرجى التحقق من تشغيل الخادم', 0);
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401 && token && !path.includes('/auth/admin/login')) {
      window.dispatchEvent(new CustomEvent('reham:admin-auth-expired'));
    }
    const msg = mapHttpErrorMessage(response.status, data?.message || data?.error);
    throw new AdminApiError(msg, response.status, data);
  }

  return data;
}

export const adminApiClient = {
  get: (endpoint, options = {}) => adminApiRequest(endpoint, { ...options, method: 'GET' }),
  post: (endpoint, body, options = {}) => adminApiRequest(endpoint, { ...options, method: 'POST', body }),
  patch: (endpoint, body, options = {}) => adminApiRequest(endpoint, { ...options, method: 'PATCH', body }),
  put: (endpoint, body, options = {}) => adminApiRequest(endpoint, { ...options, method: 'PUT', body }),
  delete: (endpoint, options = {}) => adminApiRequest(endpoint, { ...options, method: 'DELETE' })
};
