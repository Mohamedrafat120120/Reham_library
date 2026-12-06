import {
  EMAIL_REGEX,
  isValidEgyptianPhone,
  normalizeEgyptianPhone,
  isInteger
} from '../../utils/validators.js';

export const validateCustomerRegister = (body = {}) => {
  const { fullName, email, phone, password } = body;

  if (!fullName || typeof fullName !== 'string' || fullName.trim().length < 3) {
    return 'الاسم بالكامل مطلوب ويجب ألا يقل عن 3 أحرف / Full name is required and must be at least 3 characters.';
  }
  if (fullName.trim().length > 100) {
    return 'الاسم بالكامل يجب ألا يتجاوز 100 حرف / Full name cannot exceed 100 characters.';
  }

  if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    return 'يرجى تقديم بريد إلكتروني صحيح / Please provide a valid email address.';
  }

  if (!phone || typeof phone !== 'string' || !isValidEgyptianPhone(phone)) {
    return 'رقم الهاتف مطلوب ويجب أن يكون رقم محمول مصري صحيح (010 أو 011 أو 012 أو 015) / Valid 11-digit Egyptian mobile number is required.';
  }

  if (!password || typeof password !== 'string' || password.length < 6) {
    return 'كلمة المرور مطلوبة ويجب ألا تقل عن 6 أحرف / Password is required and must be at least 6 characters.';
  }

  return null;
};

export const validateCustomerLogin = (body = {}) => {
  const { emailOrPhone, password } = body;

  if (!emailOrPhone || typeof emailOrPhone !== 'string' || !emailOrPhone.trim()) {
    return 'البريد الإلكتروني أو رقم الهاتف مطلوب / Email or phone number is required.';
  }

  if (!password || typeof password !== 'string') {
    return 'كلمة المرور مطلوبة / Password is required.';
  }

  return null;
};

export const validateAdminLogin = (body = {}) => {
  const { email, password } = body;

  if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    return 'البريد الإلكتروني للمسؤول مطلوب وبصيغة صحيحة / A valid admin email address is required.';
  }

  if (!password || typeof password !== 'string') {
    return 'كلمة المرور مطلوبة / Password is required.';
  }

  return null;
};

export const validateAdminRegister = (body = {}) => {
  const { fullName, email, password, inviteCode } = body;

  if (!fullName || typeof fullName !== 'string' || fullName.trim().length < 3) {
    return 'اسم المسؤول مطلوب ويجب ألا يقل عن 3 أحرف / Admin full name is required and must be at least 3 characters.';
  }

  if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    return 'البريد الإلكتروني مطلوب وبصيغة صحيحة / A valid email address is required.';
  }

  if (!password || typeof password !== 'string' || password.length < 6) {
    return 'كلمة المرور مطلوبة ويجب ألا تقل عن 6 أحرف / Password is required and must be at least 6 characters.';
  }

  const code = (inviteCode || body.code || '').trim();
  if (!code) {
    return 'كود الدعوة الإداري مطلوب للتسجيل / Admin invitation code is required for registration.';
  }

  return null;
};

export const validateVerifyInvite = (body = {}) => {
  const code = (body.inviteCode || body.code || '').trim();
  if (!code) {
    return 'رمز الدعوة مطلوب / Invitation code is required.';
  }
  return null;
};

export const validateForgotPassword = (body = {}) => {
  const identifier = (body.emailOrPhone || body.email || '').trim();
  if (!identifier) {
    return 'البريد الإلكتروني أو رقم الهاتف مطلوب / Email or phone number is required.';
  }
  return null;
};

export const validateResetPassword = (body = {}) => {
  const identifier = (body.emailOrPhone || body.email || '').trim();
  const code = (body.code || '').trim();
  const { newPassword } = body;

  if (!identifier) {
    return 'البريد الإلكتروني أو رقم الهاتف مطلوب / Email or phone number is required.';
  }
  if (!code || code.length < 4) {
    return 'كود التحقق مطلوب / Reset verification code is required.';
  }
  if (!newPassword || typeof newPassword !== 'string' || newPassword.length < 6) {
    return 'كلمة المرور الجديدة يجب ألا تقل عن 6 أحرف / New password must be at least 6 characters.';
  }

  return null;
};

export const validateChangePassword = (body = {}) => {
  const { currentPassword, newPassword } = body;
  if (!currentPassword || typeof currentPassword !== 'string') {
    return 'كلمة المرور الحالية مطلوبة / Current password is required.';
  }
  if (!newPassword || typeof newPassword !== 'string' || newPassword.length < 6) {
    return 'كلمة المرور الجديدة يجب ألا تقل عن 6 أحرف / New password must be at least 6 characters.';
  }
  return null;
};

export const validateCreateInvitation = (body = {}) => {
  const { department, usageLimit, expiresAt } = body;

  if (!department || typeof department !== 'string' || !department.trim()) {
    return 'القسم التابع له المسؤول مطلوب / Department is required.';
  }

  if (usageLimit !== undefined) {
    if (!isInteger(usageLimit) || usageLimit < 1 || usageLimit > 100) {
      return 'عدد مرات الاستخدام يجب أن يكون رقماً صحيحاً بين 1 و 100 / Usage limit must be an integer between 1 and 100.';
    }
  }

  if (!expiresAt) {
    return 'تاريخ انتهاء صلاحية كود الدعوة مطلوب / Expiration date is required.';
  }

  const expDate = new Date(expiresAt);
  if (isNaN(expDate.getTime()) || expDate.getTime() <= Date.now()) {
    return 'تاريخ انتهاء الصلاحية يجب أن يكون تاريخاً مستقبلياً / Expiration date must be a valid future date.';
  }

  return null;
};
