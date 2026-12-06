/**
 * Centralized Storefront API Client
 *
 * Uses VITE_API_URL from import.meta.env (default: http://localhost:5000/api/v1)
 * - Automatically injects Bearer JWT token from localStorage / sessionStorage
 * - Normalizes HTTP errors (400, 401, 403, 404, 409, 429, 500, Network)
 * - Dispatches 'reham:auth-expired' event on 401 when a token was present
 */

const RAW_BASE_URL = import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '' : 'http://localhost:5000/api/v1');
if (import.meta.env.PROD && !RAW_BASE_URL) {
  console.error('[Storefront] VITE_API_URL is missing in production build.');
}
const BASE_URL = RAW_BASE_URL.replace(/\/+$/, '');

export const STORE_TOKEN_KEY = 'reham_store_auth_token_v1';
export const STORE_USER_KEY = 'reham_store_auth_user_v1';
export const STORE_REMEMBER_KEY = 'reham_store_remember_me_v1';

export function getStoredToken() {
  try {
    return sessionStorage.getItem(STORE_TOKEN_KEY) || localStorage.getItem(STORE_TOKEN_KEY) || null;
  } catch {
    return null;
  }
}

export class ApiError extends Error {
  constructor(message, status, data = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

function mapHttpErrorMessage(status, serverMessage) {
  if (serverMessage) return serverMessage;
  switch (status) {
    case 400:
      return 'البيانات المرسلة غير صالحة، يرجى المراجعة والمحاولة مرة أخرى';
    case 401:
      return 'انتهت صلاحية الجلسة أو يرجى تسجيل الدخول أولاً';
    case 403:
      return 'ليس لديك صلاحية للقيام بهذه العملية';
    case 404:
      return 'العنصر المطلوب غير موجود';
    case 409:
      return 'هذا السجل موجود بالفعل';
    case 429:
      return 'تم إرسال طلبات كثيرة جداً، يرجى الانتظار قليلاً والمحاولة مجدداً';
    case 500:
    default:
      return 'حدث خطأ في الخادم، يرجى المحاولة مرة أخرى لاحقاً';
  }
}

export async function apiRequest(endpoint, { method = 'GET', body, params, headers = {}, skipAuth = false } = {}) {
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

  const token = !skipAuth ? getStoredToken() : null;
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
    throw new ApiError(
      'تعذر الاتصال بالخادم، يرجى التحقق من اتصالك بالإنترنت أو تشغيل الخادم',
      0
    );
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401 && token && !path.includes('/auth/login')) {
      window.dispatchEvent(new CustomEvent('reham:auth-expired'));
    }
    const msg = mapHttpErrorMessage(response.status, data?.message || data?.error);
    throw new ApiError(msg, response.status, data);
  }

  return data;
}

export const apiClient = {
  get: (endpoint, options = {}) => apiRequest(endpoint, { ...options, method: 'GET' }),
  post: (endpoint, body, options = {}) => apiRequest(endpoint, { ...options, method: 'POST', body }),
  patch: (endpoint, body, options = {}) => apiRequest(endpoint, { ...options, method: 'PATCH', body }),
  put: (endpoint, body, options = {}) => apiRequest(endpoint, { ...options, method: 'PUT', body }),
  delete: (endpoint, options = {}) => apiRequest(endpoint, { ...options, method: 'DELETE' })
};
