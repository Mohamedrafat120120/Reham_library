import crypto from 'crypto';
import { User } from '../users/user.model.js';
import { AdminInvitation } from '../admin-invitations/adminInvitation.model.js';
import { signToken, revokeToken } from '../../services/token.service.js';
import { notificationService } from '../../services/notification.service.js';
import { hashOtpWithPepper } from '../../utils/security.js';
import { AppError } from '../../utils/AppError.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { env } from '../../config/env.js';

/**
 * Admin Login
 * POST /api/v1/auth/admin/login
 */
export const adminLogin = asyncHandler(async (req, res, next) => {
  const { email, password, rememberMe } = req.body;
  const cleanEmail = (email || '').trim().toLowerCase();

  // 1. Find user with password
  const user = await User.findOne({ email: cleanEmail }).select('+password');

  if (!user) {
    return next(new AppError('بيانات الاعتماد غير صحيحة أو أن الحساب ليس لديه صلاحيات الإدارة / Invalid credentials.', 401));
  }

  // 2. Role separation check: If customer, return explicit customer rejection for admin panel UI
  if (user.role === 'customer') {
    return res.status(403).json({
      status: 'fail',
      statusCode: 403,
      isCustomerRejection: true,
      message: 'هذا البريد مسجل كحساب عميل (Customer). ليس لديك صلاحيات الدخول إلى لوحة إدارة متجر ريهام / Access denied: Customer accounts cannot access the admin dashboard.'
    });
  }

  // 3. Confirm role is admin or super_admin
  if (!['admin', 'super_admin'].includes(user.role)) {
    return next(new AppError('تم رفض الوصول: هذا الحساب لا يملك الدور الإداري المصرح به / Admin privileges required.', 403));
  }

  // 4. Confirm account is active
  if (!user.isActive) {
    return next(new AppError('تم تعطيل هذا الحساب الإداري، يرجى مراجعة مدير النظام / Admin account is deactivated.', 403));
  }

  // 5. Verify password
  const isMatch = await user.correctPassword(password, user.password);
  if (!isMatch) {
    return next(new AppError('كلمة المرور غير صحيحة، يرجى إعادة المحاولة / Invalid credentials.', 401));
  }

  // 6. Update last login timestamp
  user.lastLoginAt = new Date();
  await user.save({ validateBeforeSave: false });

  // 7. Generate JWT token
  const token = signToken(user, { rememberMe: Boolean(rememberMe) });

  res.status(200).json({
    status: 'success',
    message: 'تم تسجيل دخول المسؤول بنجاح / Admin authenticated successfully',
    token,
    admin: user,
    user,
    rememberMe: Boolean(rememberMe)
  });
});

/**
 * Admin Registration using Restricted Invitation Code
 * POST /api/v1/auth/admin/register
 */
export const adminRegister = asyncHandler(async (req, res, next) => {
  const { fullName, email, password, inviteCode } = req.body;
  const cleanEmail = (email || '').trim().toLowerCase();
  const rawCode = (inviteCode || req.body.code || '').trim().toUpperCase();

  if (!rawCode) {
    return next(new AppError('كود الدعوة الإداري مطلوب. التسجيل في لوحة التحكم مقيد بنظام الدعوات فقط / Invitation code is required.', 400));
  }

  // 1. Prevent duplicate email in user collection
  const existingUser = await User.findOne({ email: cleanEmail });
  if (existingUser) {
    return next(new AppError('هذا البريد الإلكتروني مسجل بالفعل في النظام / Email is already registered.', 409));
  }

  // 2. Hash raw invitation code
  const codeHash = AdminInvitation.hashInvitationCode(rawCode);

  // 3. ATOMIC Check & Increment to prevent race-condition overuse:
  // Updates `timesUsed` atomically if and only if timesUsed < usageLimit and valid/active
  const invitation = await AdminInvitation.findOneAndUpdate(
    {
      codeHash,
      isActive: true,
      expiresAt: { $gt: new Date() },
      $expr: { $lt: ['$timesUsed', '$usageLimit'] }
    },
    {
      $inc: { timesUsed: 1 }
    },
    { new: true }
  );

  // 4. If atomic update failed, diagnose exact operational reason
  if (!invitation) {
    const inviteDoc = await AdminInvitation.findOne({ codeHash }).select('+codeHash');

    if (!inviteDoc) {
      return next(new AppError('كود الدعوة غير معتمد / Invalid invitation code.', 400));
    }
    if (!inviteDoc.isActive) {
      return next(new AppError('تم إلغاء تفعيل كود الدعوة هذا / Invitation code is deactivated.', 403));
    }
    if (inviteDoc.expiresAt <= new Date()) {
      return next(new AppError('كود الدعوة منتهي الصلاحية / Invitation code has expired.', 400));
    }
    if (inviteDoc.timesUsed >= inviteDoc.usageLimit) {
      return next(new AppError('تم استنفاد الحد الأقصى لمرات استخدام كود الدعوة / Invitation code usage limit exceeded.', 400));
    }

    return next(new AppError('كود الدعوة غير صالح / Invitation code is invalid.', 400));
  }

  // 5. Create Admin Account strictly with assignedRole (never super_admin from invitation)
  let newAdmin;
  try {
    newAdmin = await User.create({
      fullName: fullName.trim(),
      email: cleanEmail,
      password,
      role: invitation.assignedRole,
      department: invitation.department,
      invitation: invitation._id,
      isActive: true
    });
  } catch (creationError) {
    // Rollback atomic usage increment if creation fails
    await AdminInvitation.updateOne({ _id: invitation._id }, { $inc: { timesUsed: -1 } });
    throw creationError;
  }

  const token = signToken(newAdmin);

  res.status(201).json({
    status: 'success',
    message: 'تم تسجيل حساب المسؤول بنجاح / Admin registered successfully',
    token,
    admin: newAdmin,
    user: newAdmin
  });
});

/**
 * Verify Invitation Code (Helper for live UI feedback)
 * POST /api/v1/auth/admin/verify-invite
 */
export const verifyInvitationCode = asyncHandler(async (req, res, next) => {
  const rawCode = (req.body.inviteCode || req.body.code || '').trim().toUpperCase();

  if (!rawCode) {
    return res.status(200).json({ valid: false, message: 'يرجى كتابة رمز الدعوة أولاً' });
  }

  const codeHash = AdminInvitation.hashInvitationCode(rawCode);
  const invite = await AdminInvitation.findOne({ codeHash }).select('+codeHash');

  if (!invite) {
    return res.status(200).json({ valid: false, message: 'كود الدعوة غير معتمد' });
  }

  if (!invite.isActive) {
    return res.status(200).json({ valid: false, message: 'كود الدعوة ملغي وغير مفعل' });
  }

  if (invite.expiresAt <= new Date()) {
    return res.status(200).json({ valid: false, message: 'كود الدعوة منتهي الصلاحية' });
  }

  if (invite.timesUsed >= invite.usageLimit) {
    return res.status(200).json({ valid: false, message: 'تم استنفاد عدد مرات استخدام هذا الكود' });
  }

  res.status(200).json({
    valid: true,
    department: invite.department,
    assignedRole: invite.assignedRole
  });
});

/**
 * Get Current Admin Profile
 * GET /api/v1/auth/admin/me
 */
export const getAdminMe = asyncHandler(async (req, res, next) => {
  res.status(200).json({
    status: 'success',
    admin: req.user,
    user: req.user
  });
});

/**
 * Admin Logout
 * POST /api/v1/auth/admin/logout
 */
export const adminLogout = asyncHandler(async (req, res, next) => {
  let token;
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  }

  if (token) {
    await revokeToken(token);
  }

  res.status(200).json({
    status: 'success',
    message: 'تم تسجيل خروج المسؤول بنجاح / Admin logged out successfully'
  });
});

/**
 * Admin Forgot Password
 * POST /api/v1/auth/admin/forgot-password
 */
export const adminForgotPassword = asyncHandler(async (req, res, next) => {
  const cleanEmail = (req.body.email || '').trim().toLowerCase();

  const admin = await User.findOne({
    email: cleanEmail,
    role: { $in: ['admin', 'super_admin'] }
  });

  let otpCodeForDev = null;

  if (admin && admin.isActive) {
    const rawOtp = crypto.randomInt(100000, 999999).toString();
    // HMAC-SHA256 with server-side pepper protects against offline brute-forcing
    const codeHash = hashOtpWithPepper(rawOtp);

    admin.passwordReset = {
      codeHash,
      expiresAt: new Date(Date.now() + env.jwt.resetExpiresMinutes * 60 * 1000),
      attempts: 0
    };

    await admin.save({ validateBeforeSave: false });

    const delivery = await notificationService.sendPasswordResetOtp({
      to: admin.email,
      channel: 'email',
      otpCode: rawOtp,
      fullName: admin.fullName,
      isAdmin: true
    });

    if (env.nodeEnv === 'production' && !delivery.delivered) {
      admin.passwordReset = { codeHash: null, expiresAt: null, attempts: 0 };
      await admin.save({ validateBeforeSave: false });
      return next(
        new AppError(
          'تعذر إرسال رمز الاستعادة حالياً، يرجى المحاولة لاحقاً / Unable to deliver admin verification code right now.',
          503
        )
      );
    }

    if (env.nodeEnv !== 'production') {
      otpCodeForDev = rawOtp;
    }
  }

  res.status(200).json({
    status: 'success',
    message: 'إذا كان البريد الإداري مسجلاً، فسيتم إرسال تعليمات استعادة كلمة المرور / If this admin email exists, instructions have been sent.',
    ...(otpCodeForDev ? { code: otpCodeForDev, devHint: 'OTP code included in development mode only' } : {})
  });
});

/**
 * Admin Reset Password with Code
 * POST /api/v1/auth/admin/reset-password
 */
export const adminResetPassword = asyncHandler(async (req, res, next) => {
  const cleanEmail = (req.body.email || '').trim().toLowerCase();
  const code = (req.body.code || '').trim();
  const { newPassword } = req.body;

  const admin = await User.findOne({
    email: cleanEmail,
    role: { $in: ['admin', 'super_admin'] }
  }).select('+passwordReset.codeHash');

  if (!admin || !admin.passwordReset || !admin.passwordReset.codeHash) {
    return next(new AppError('كود التحقق غير صحيح أو لم يتم طلبه / Invalid reset code.', 400));
  }

  if (!admin.passwordReset.expiresAt || new Date() > admin.passwordReset.expiresAt) {
    admin.passwordReset = { codeHash: null, expiresAt: null, attempts: 0 };
    await admin.save({ validateBeforeSave: false });
    return next(new AppError('انتهت صلاحية كود التحقق / Reset code has expired.', 400));
  }

  if (admin.passwordReset.attempts >= env.auth.maxResetAttempts) {
    admin.passwordReset = { codeHash: null, expiresAt: null, attempts: 0 };
    await admin.save({ validateBeforeSave: false });
    return next(new AppError('تم تجاوز عدد المحاولات الخاطئة / Maximum attempts exceeded.', 429));
  }

  const submittedHash = hashOtpWithPepper(code);
  if (submittedHash !== admin.passwordReset.codeHash) {
    admin.passwordReset.attempts += 1;
    await admin.save({ validateBeforeSave: false });
    return next(new AppError('كود التحقق غير صحيح / Invalid reset code.', 400));
  }

  admin.password = newPassword;
  admin.passwordReset = { codeHash: null, expiresAt: null, attempts: 0 };
  await admin.save();

  const token = signToken(admin);

  res.status(200).json({
    status: 'success',
    message: 'تم تحديث كلمة المرور للمسؤول بنجاح / Admin password reset successfully',
    token,
    admin
  });
});
