import {
  EMAIL_REGEX,
  normalizeEgyptianPhone,
  isValidEgyptianPhone,
  isValidUrlOrPath
} from '../../utils/validators.js';

export const ALLOWED_SETTING_KEYS = Object.freeze([
  'storeName',
  'storeEnglishName',
  'slogan',
  'description',
  'contact',
  'instaPay',
  'cashOnDeliveryEnabled',
  'shipping',
  'socialLinks',
  'specialOfferBanner'
]);

export const SENSITIVE_SETTING_KEYS = Object.freeze([
  'instaPay',
  'cashOnDeliveryEnabled',
  'shipping'
]);

const isHttpUrl = (val) => {
  if (typeof val !== 'string') return false;
  return /^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(val.trim());
};

/**
 * Validate PATCH /api/v1/admin/settings payload
 */
export const validateUpdateStoreSettings = (body) => {
  if (!body || typeof body !== 'object' || Array.isArray(body) || Object.keys(body).length === 0) {
    return 'يجب إرسال بيانات الإعدادات للتحديث / Update payload is required';
  }

  // Reject arbitrary/unlisted fields (mass-assignment guard)
  const unknownKeys = Object.keys(body).filter((k) => !ALLOWED_SETTING_KEYS.includes(k));
  if (unknownKeys.length > 0) {
    return `حقول غير مدعومة أو غير مسموح بتعديلها: ${unknownKeys.join(', ')} / Unsupported fields: ${unknownKeys.join(', ')}`;
  }

  if (body.storeName !== undefined && (typeof body.storeName !== 'string' || body.storeName.trim().length < 2)) {
    return 'اسم المتجر يجب أن لا يقل عن حرفين / storeName must be at least 2 characters';
  }

  if (body.storeEnglishName !== undefined && (typeof body.storeEnglishName !== 'string' || body.storeEnglishName.trim().length < 2)) {
    return 'الاسم الإنجليزي للمتجر يجب أن لا يقل عن حرفين / storeEnglishName must be at least 2 characters';
  }

  // Contact validations
  if (body.contact !== undefined) {
    if (!body.contact || typeof body.contact !== 'object') {
      return 'contact must be an object';
    }
    const { whatsappNumber, displayWhatsappNumber, supportPhone, email } = body.contact;

    if (displayWhatsappNumber !== undefined && displayWhatsappNumber !== '') {
      const norm = normalizeEgyptianPhone(displayWhatsappNumber);
      if (!isValidEgyptianPhone(norm)) {
        return 'رقم واتساب العرض غير صالح / Invalid Egyptian displayWhatsappNumber';
      }
    }

    if (supportPhone !== undefined && supportPhone !== '') {
      const norm = normalizeEgyptianPhone(supportPhone);
      if (!isValidEgyptianPhone(norm)) {
        return 'رقم هاتف الدعم غير صالح / Invalid Egyptian supportPhone';
      }
    }

    if (whatsappNumber !== undefined && whatsappNumber !== '') {
      const norm = normalizeEgyptianPhone(whatsappNumber);
      if (!isValidEgyptianPhone(norm)) {
        return 'رقم الواتساب غير صالح / Invalid Egyptian whatsappNumber';
      }
    }

    if (email !== undefined && email !== '' && !EMAIL_REGEX.test(String(email).trim())) {
      return 'البريد الإلكتروني غير صالح / Invalid contact email address';
    }
  }

  // Social links validations
  if (body.socialLinks !== undefined) {
    if (!body.socialLinks || typeof body.socialLinks !== 'object') {
      return 'socialLinks must be an object';
    }
    for (const key of ['facebook', 'instagram', 'tiktok', 'telegram']) {
      const val = body.socialLinks[key];
      if (val !== undefined && val !== '' && !isHttpUrl(val)) {
        return `رابط ${key} غير صالح، يجب أن يبدأ بـ http:// أو https:// / Invalid URL for socialLinks.${key}`;
      }
    }
  }

  // InstaPay validations
  if (body.instaPay !== undefined) {
    if (!body.instaPay || typeof body.instaPay !== 'object') {
      return 'instaPay must be an object';
    }
    if (body.instaPay.enabled !== undefined && typeof body.instaPay.enabled !== 'boolean') {
      return 'instaPay.enabled must be a boolean';
    }
    if (body.instaPay.phone !== undefined && body.instaPay.phone !== '') {
      const norm = normalizeEgyptianPhone(body.instaPay.phone);
      if (!isValidEgyptianPhone(norm)) {
        return 'رقم هاتف إنستاباي غير صالح / Invalid Egyptian instaPay.phone';
      }
    }
  }

  if (body.cashOnDeliveryEnabled !== undefined && typeof body.cashOnDeliveryEnabled !== 'boolean') {
    return 'cashOnDeliveryEnabled must be a boolean';
  }

  // Shipping validations
  if (body.shipping !== undefined) {
    if (!body.shipping || typeof body.shipping !== 'object') {
      return 'shipping must be an object';
    }
    const { defaultFee, freeShippingThreshold, governorateRates } = body.shipping;
    if (defaultFee !== undefined && (typeof defaultFee !== 'number' || defaultFee < 0)) {
      return 'defaultFee cannot be negative';
    }
    if (freeShippingThreshold !== undefined && (typeof freeShippingThreshold !== 'number' || freeShippingThreshold < 0)) {
      return 'freeShippingThreshold cannot be negative';
    }
    if (governorateRates !== undefined) {
      if (!Array.isArray(governorateRates)) {
        return 'shipping.governorateRates must be an array';
      }
      for (const g of governorateRates) {
        if (!g || typeof g !== 'object' || !g.id || typeof g.id !== 'string') {
          return 'Each governorate update must include a valid governorate id';
        }
        if (g.fee !== undefined && (typeof g.fee !== 'number' || g.fee < 0)) {
          return `Shipping fee for governorate "${g.id}" cannot be negative`;
        }
        if (g.isActive !== undefined && typeof g.isActive !== 'boolean') {
          return `isActive for governorate "${g.id}" must be a boolean`;
        }
      }
    }
  }

  // Promotional banner validations
  if (body.specialOfferBanner !== undefined) {
    if (!body.specialOfferBanner || typeof body.specialOfferBanner !== 'object') {
      return 'specialOfferBanner must be an object';
    }
    const { isActive, ctaLink, endsAt } = body.specialOfferBanner;
    if (isActive !== undefined && typeof isActive !== 'boolean') {
      return 'specialOfferBanner.isActive must be a boolean';
    }
    if (ctaLink !== undefined && ctaLink !== '' && !isValidUrlOrPath(ctaLink)) {
      return 'رابط البانر الترويجي غير صالح / Invalid specialOfferBanner.ctaLink';
    }
    if (endsAt !== undefined && endsAt !== null && Number.isNaN(new Date(endsAt).getTime())) {
      return 'تاريخ انتهاء البانر غير صالح / Invalid specialOfferBanner.endsAt date';
    }
  }

  return null;
};
