import crypto from 'crypto';
import { User } from '../users/user.model.js';
import { signToken, revokeToken } from '../../services/token.service.js';
import { notificationService } from '../../services/notification.service.js';
import { hashOtpWithPepper } from '../../utils/security.js';
import { AppError } from '../../utils/AppError.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { normalizeEgyptianPhone, isValidEgyptianPhone, EMAIL_REGEX } from '../../utils/validators.js';
import { env } from '../../config/env.js';

/**
 * Customer Registration
 * POST /api/v1/auth/register
 */
export const registerCustomer = asyncHandler(async (req, res, next) => {
  const { fullName, email, phone, password } = req.body;

  const cleanEmail = email.trim().toLowerCase();
  const cleanPhone = normalizeEgyptianPhone(phone);

  // 1. Prevent duplicate email
  const existingEmail = await User.findOne({ email: cleanEmail });
  if (existingEmail) {
    return next(new AppError('هذا البريد الإلكتروني مسجل بالفعل لدينا / This email address is already registered.', 409));
  }

  // 2. Prevent duplicate phone number
  const existingPhone = await User.findOne({ phone: cleanPhone });
  if (existingPhone) {
    return next(new AppError('رقم الهاتف هذا مسجل بالفعل لدينا / This phone number is already registered.', 409));
  }

  // 3. Create user strictly as customer (discard any role passed by client)
  const newUser = await User.create({
    fullName: fullName.trim(),
    email: cleanEmail,
    phone: cleanPhone,
    password,
    role: 'customer',
    isActive: true
  });

  const token = signToken(newUser);

  res.status(201).json({
    status: 'success',
    message: 'تم إنشاء الحساب بنجاح / Account created successfully',
    token,
    user: newUser
  });
});

/**
 * Customer / General Login (accepts email or phone number)
 * POST /api/v1/auth/login
 */
export const login = asyncHandler(async (req, res, next) => {
  const { emailOrPhone, password, rememberMe } = req.body;

  const identifier = emailOrPhone.trim();
  let query;

  if (identifier.includes('@')) {
    query = { email: identifier.toLowerCase() };
  } else {
    query = { phone: normalizeEgyptianPhone(identifier) };
  }

  // Find user and select password explicitly
  const user = await User.findOne(query).select('+password');

  if (!user) {
    return next(new AppError('البريد الإلكتروني أو رقم الهاتف غير مسجل في مكتبة ريهام / Invalid credentials.', 401));
  }

  if (!user.isActive) {
    return next(new AppError('تم تعطيل هذا الحساب، يرجى التواصل مع إدارة المتجر / Account is deactivated.', 403));
  }

  // Verify password
  const isMatch = await user.correctPassword(password, user.password);
  if (!isMatch) {
    return next(new AppError('كلمة المرور غير صحيحة، يرجى المحاولة مجدداً / Invalid credentials.', 401));
  }

  // Update last login timestamp
  user.lastLoginAt = new Date();
  await user.save({ validateBeforeSave: false });

  const token = signToken(user, { rememberMe: Boolean(rememberMe) });

  res.status(200).json({
    status: 'success',
    message: 'تم تسجيل الدخول بنجاح / Logged in successfully',
    token,
    user,
    rememberMe: Boolean(rememberMe)
  });
});

/**
 * Get Current Authenticated User Profile
 * GET /api/v1/auth/me
 */
export const getMe = asyncHandler(async (req, res, next) => {
  res.status(200).json({
    status: 'success',
    user: req.user
  });
});

/**
 * Logout
 * POST /api/v1/auth/logout
 */
export const logout = asyncHandler(async (req, res, next) => {
  let token;
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  }

  // Revoke token server-side if provided
  if (token) {
    await revokeToken(token);
  }

  res.status(200).json({
    status: 'success',
    message: 'تم تسجيل الخروج بنجاح / Logged out successfully'
  });
});

/**
 * Forgot Password - Generates cryptographically secure 6-digit OTP
 * POST /api/v1/auth/forgot-password
 */
export const forgotPassword = asyncHandler(async (req, res, next) => {
  const identifier = (req.body.emailOrPhone || req.body.email || '').trim();

  let query;
  let isEmail = false;

  if (identifier.includes('@')) {
    query = { email: identifier.toLowerCase() };
    isEmail = true;
  } else {
    query = { phone: normalizeEgyptianPhone(identifier) };
  }

  const user = await User.findOne(query);

  let otpCodeForDev = null;

  if (user && user.isActive) {
    // Generate secure 6-digit OTP
    const rawOtp = crypto.randomInt(100000, 999999).toString();
    // HMAC-SHA256 with server-side pepper protects against offline brute-forcing
    const codeHash = hashOtpWithPepper(rawOtp);

    const expiresAt = new Date(Date.now() + env.jwt.resetExpiresMinutes * 60 * 1000);

    user.passwordReset = {
      codeHash,
      expiresAt,
      attempts: 0
    };

    await user.save({ validateBeforeSave: false });

    // Dispatch OTP via notification service
    const delivery = await notificationService.sendPasswordResetOtp({
      to: isEmail ? user.email : user.phone,
      channel: isEmail ? 'email' : 'sms',
      otpCode: rawOtp,
      fullName: user.fullName,
      isAdmin: false
    });

    if (env.nodeEnv === 'production' && !delivery.delivered) {
      user.passwordReset = { codeHash: null, expiresAt: null, attempts: 0 };
      await user.save({ validateBeforeSave: false });
      return next(
        new AppError(
          'تعذر إرسال رمز الاستعادة حالياً، يرجى المحاولة لاحقاً / Unable to deliver verification code right now. Please try again later.',
          503
        )
      );
    }

    if (env.nodeEnv !== 'production') {
      otpCodeForDev = rawOtp;
    }
  }

  // Consistent message to prevent account enumeration
  res.status(200).json({
    status: 'success',
    message: 'إذا كان الحساب مسجلاً لدينا، فسيتم إرسال كود التحقق لاستعادة كلمة المرور / If an account with this identifier exists, a reset code has been sent.',
    ...(otpCodeForDev ? { code: otpCodeForDev, devHint: 'OTP code included in development mode only' } : {})
  });
});

/**
 * Reset Password with OTP Code
 * POST /api/v1/auth/reset-password
 */
export const resetPassword = asyncHandler(async (req, res, next) => {
  const identifier = (req.body.emailOrPhone || req.body.email || '').trim();
  const code = (req.body.code || '').trim();
  const { newPassword } = req.body;

  let query;
  if (identifier.includes('@')) {
    query = { email: identifier.toLowerCase() };
  } else {
    query = { phone: normalizeEgyptianPhone(identifier) };
  }

  const user = await User.findOne(query).select('+passwordReset.codeHash');

  if (!user || !user.passwordReset || !user.passwordReset.codeHash) {
    return next(new AppError('كود التحقق غير صحيح أو لم يتم طلبه / Invalid or unrequested reset code.', 400));
  }

  // Check expiration
  if (!user.passwordReset.expiresAt || new Date() > user.passwordReset.expiresAt) {
    user.passwordReset = { codeHash: null, expiresAt: null, attempts: 0 };
    await user.save({ validateBeforeSave: false });
    return next(new AppError('انتهت صلاحية كود التحقق، يرجى طلب كود جديد / Reset code has expired. Please request a new one.', 400));
  }

  // Check attempt limit
  if (user.passwordReset.attempts >= env.auth.maxResetAttempts) {
    user.passwordReset = { codeHash: null, expiresAt: null, attempts: 0 };
    await user.save({ validateBeforeSave: false });
    return next(new AppError('تم تجاوز الحد الأقصى للمحاولات الخاطئة، يرجى طلب كود جديد / Maximum reset attempts exceeded. Please request a new code.', 429));
  }

  // Verify hash using server-side pepper
  const submittedHash = hashOtpWithPepper(code);
  if (submittedHash !== user.passwordReset.codeHash) {
    user.passwordReset.attempts += 1;
    await user.save({ validateBeforeSave: false });
    const remaining = env.auth.maxResetAttempts - user.passwordReset.attempts;
    return next(new AppError(`كود التحقق غير صحيح. تبقى لك ${remaining} محاولات / Invalid reset code. ${remaining} attempts remaining.`, 400));
  }

  // Set new password (triggers pre-save bcrypt hash and passwordChangedAt update)
  user.password = newPassword;
  user.passwordReset = { codeHash: null, expiresAt: null, attempts: 0 };
  await user.save();

  // Issue new token
  const token = signToken(user);

  res.status(200).json({
    status: 'success',
    message: 'تم تغيير كلمة المرور بنجاح / Password reset successfully',
    token,
    user
  });
});

/**
 * Change Password (Authenticated)
 * PUT /api/v1/auth/change-password
 */
export const changePassword = asyncHandler(async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+password');
  if (!user) {
    return next(new AppError('المستخدم غير موجود / User not found.', 404));
  }

  const isMatch = await user.correctPassword(currentPassword, user.password);
  if (!isMatch) {
    return next(new AppError('كلمة المرور الحالية غير صحيحة / Current password is incorrect.', 400));
  }

  user.password = newPassword;
  await user.save();

  const token = signToken(user);

  res.status(200).json({
    status: 'success',
    message: 'تم تغيير كلمة المرور بنجاح / Password updated successfully',
    token,
    user
  });
});

/**
 * Update Profile (Authenticated)
 * PUT /api/v1/auth/profile
 */
export const updateProfile = asyncHandler(async (req, res, next) => {
  const { fullName, phone, defaultShippingAddress } = req.body;

  const user = await User.findById(req.user._id);
  if (!user) {
    return next(new AppError('المستخدم غير موجود / User not found.', 404));
  }

  if (fullName && typeof fullName === 'string') {
    if (fullName.trim().length < 3) {
      return next(new AppError('الاسم بالكامل يجب ألا يقل عن 3 أحرف', 400));
    }
    user.fullName = fullName.trim();
  }

  if (phone) {
    const cleanPhone = normalizeEgyptianPhone(phone);
    if (!isValidEgyptianPhone(cleanPhone)) {
      return next(new AppError('رقم الهاتف يجب أن يكون رقم محمول مصري صحيح', 400));
    }
    const duplicate = await User.findOne({ phone: cleanPhone, _id: { $ne: user._id } });
    if (duplicate) {
      return next(new AppError('رقم الهاتف هذا مسجل لحساب آخر بالفعل', 409));
    }
    user.phone = cleanPhone;
  }

  if (defaultShippingAddress && typeof defaultShippingAddress === 'object') {
    user.defaultShippingAddress = defaultShippingAddress;
  }

  await user.save();

  res.status(200).json({
    status: 'success',
    message: 'تم تحديث الملف الشخصي بنجاح / Profile updated successfully',
    user
  });
});
