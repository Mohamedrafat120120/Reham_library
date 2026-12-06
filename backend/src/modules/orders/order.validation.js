import mongoose from 'mongoose';
import {
  EMAIL_REGEX,
  normalizeEgyptianPhone,
  isValidEgyptianPhone,
  isValidUrlOrPath
} from '../../utils/validators.js';
import { ORDER_STATUSES, PAYMENT_METHODS, PAYMENT_STATUSES } from './order.model.js';

export const isValidObjectId = (id) => {
  return typeof id === 'string' && mongoose.Types.ObjectId.isValid(id);
};

/**
 * Extract normalized shipping address from either `body.shippingAddress` or top-level fields
 * for seamless compatibility with Storefront CheckoutForm.jsx.
 */
export const extractShippingInput = (body) => {
  const src = body?.shippingAddress && typeof body.shippingAddress === 'object'
    ? body.shippingAddress
    : body || {};

  return {
    fullName: typeof src.fullName === 'string' ? src.fullName.trim() : '',
    phone: normalizeEgyptianPhone(src.phone) || '',
    whatsapp: src.whatsapp ? normalizeEgyptianPhone(src.whatsapp) : undefined,
    email: typeof src.email === 'string' ? src.email.trim().toLowerCase() : '',
    governorateId: typeof (src.governorateId || src.governorate) === 'string'
      ? (src.governorateId || src.governorate).trim().toLowerCase()
      : '',
    city: typeof src.city === 'string' ? src.city.trim() : '',
    address: typeof src.address === 'string' ? src.address.trim() : '',
    notes: typeof src.notes === 'string' ? src.notes.trim() : ''
  };
};

/**
 * Validate POST /api/v1/orders/checkout payload
 */
export const validateCheckout = (body) => {
  if (!body || typeof body !== 'object') {
    return 'بيانات الطلب مطلوبة / Checkout payload is required';
  }

  const shipping = extractShippingInput(body);

  if (!shipping.fullName || shipping.fullName.length < 3) {
    return 'الاسم بالكامل مطلوب (3 أحرف على الأقل) / Recipient full name is required (min 3 characters)';
  }

  if (!shipping.phone || !isValidEgyptianPhone(shipping.phone)) {
    return 'يرجى إدخال رقم هاتف مصري صحيح يبدأ بـ 01 (11 رقماً) / Valid 11-digit Egyptian phone number is required';
  }

  if (shipping.whatsapp && !isValidEgyptianPhone(shipping.whatsapp)) {
    return 'رقم الواتساب غير صالح / WhatsApp number must be a valid 11-digit Egyptian mobile number';
  }

  if (shipping.email && !EMAIL_REGEX.test(shipping.email)) {
    return 'البريد الإلكتروني غير صالح / Invalid shipping email address';
  }

  if (!shipping.governorateId) {
    return 'المحافظة مطلوبة / Governorate ID is required';
  }

  if (!shipping.city || shipping.city.length < 2) {
    return 'المدينة أو المنطقة مطلوبة / City or district is required (min 2 characters)';
  }

  if (!shipping.address || shipping.address.length < 8) {
    return 'العنوان التفصيلي مطلوب (8 أحرف على الأقل) / Detailed street address is required (min 8 characters)';
  }

  const rawMethod = body.paymentMethod ?? body.payment?.method;
  if (!rawMethod || typeof rawMethod !== 'string') {
    return 'طريقة الدفع مطلوبة / Payment method is required';
  }

  const normalizedMethod = rawMethod.trim().toLowerCase();
  if (!PAYMENT_METHODS.includes(normalizedMethod)) {
    return `طريقة الدفع غير مدعومة، يجب أن تكون: ${PAYMENT_METHODS.join(' أو ')} / Invalid payment method`;
  }

  const proofUrl = body.proofImageUrl ?? body.payment?.proofImageUrl;
  if (proofUrl && !isValidUrlOrPath(proofUrl)) {
    return 'رابط إثبات الدفع غير صالح / Payment proof image must be a valid URL or path';
  }

  return null;
};

/**
 * Validate PATCH /api/v1/orders/:id/cancel payload
 */
export const validateCancelOrder = (body) => {
  if (body && body.reason !== undefined && typeof body.reason !== 'string') {
    return 'سبب الإلغاء يجب أن يكون نصاً / Cancellation reason must be a string';
  }
  if (body?.reason && body.reason.trim().length > 500) {
    return 'سبب الإلغاء لا يمكن أن يتجاوز 500 حرف / Cancellation reason cannot exceed 500 characters';
  }
  return null;
};

/**
 * Validate PATCH /api/v1/admin/orders/:id/status payload
 */
export const validateAdminUpdateOrderStatus = (body) => {
  if (!body || typeof body !== 'object') {
    return 'Request body is required';
  }
  const { status, note } = body;
  if (!status || typeof status !== 'string' || !ORDER_STATUSES.includes(status.trim().toLowerCase())) {
    return `حالة الطلب غير صالحة. القيم المسموحة: ${ORDER_STATUSES.join(', ')}`;
  }
  if (note !== undefined && typeof note !== 'string') {
    return 'الملاحظة يجب أن تكون نصاً / Note must be a string';
  }
  return null;
};

/**
 * Validate PATCH /api/v1/admin/orders/:id/payment-status payload
 */
export const validateAdminUpdatePaymentStatus = (body) => {
  if (!body || typeof body !== 'object') {
    return 'Request body is required';
  }
  const { status, referenceNumber, note } = body;
  if (!status || typeof status !== 'string' || !PAYMENT_STATUSES.includes(status.trim().toLowerCase())) {
    return `حالة الدفع غير صالحة. القيم المسموحة: ${PAYMENT_STATUSES.join(', ')}`;
  }
  if (referenceNumber !== undefined && typeof referenceNumber !== 'string') {
    return 'رقم المرجع يجب أن يكون نصاً / Reference number must be a string';
  }
  if (note !== undefined && typeof note !== 'string') {
    return 'الملاحظة يجب أن تكون نصاً / Note must be a string';
  }
  return null;
};
