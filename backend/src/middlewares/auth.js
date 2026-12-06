import { verifyToken, isTokenRevoked } from '../services/token.service.js';
import { User } from '../modules/users/user.model.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * Authentication Middleware
 * 
 * 1. Checks for Authorization header (Bearer <token>)
 * 2. Verifies JWT token signature and expiration
 * 3. Confirms user still exists in database
 * 4. Checks if user account is active
 * 5. Checks if user changed password after token was issued
 * 6. Attaches authenticated user document to req.user
 */
export const authenticate = asyncHandler(async (req, res, next) => {
  // 1. Extract token from header
  let token;
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  }

  if (!token) {
    return next(
      new AppError('يرجى تسجيل الدخول للوصول إلى هذه الصفحة / You are not logged in. Please log in to get access.', 401)
    );
  }

  // 2. Verify token
  let decoded;
  try {
    decoded = verifyToken(token);
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return next(
        new AppError('انتهت صلاحية جلسة تسجيل الدخول، يرجى إعادة تسجيل الدخول / Your authentication session has expired. Please log in again.', 401)
      );
    }
    return next(
      new AppError('رمز المصادقة غير صالح، يرجى تسجيل الدخول مجدداً / Invalid authentication token. Please log in again.', 401)
    );
  }

  // 3. Check if token was explicitly revoked server-side upon logout
  const revoked = await isTokenRevoked(token);
  if (revoked) {
    return next(
      new AppError('تم إنهاء صلاحية جلسة تسجيل الدخول هذه بعد تسجيل الخروج / This session has been revoked upon logout. Please log in again.', 401)
    );
  }

  // 4. Check if user still exists
  const currentUser = await User.findById(decoded.id);
  if (!currentUser) {
    return next(
      new AppError('الحساب المرتبط بهذه الجلسة لم يعد موجوداً / The user belonging to this token no longer exists.', 401)
    );
  }

  // 4. Check if user is active
  if (!currentUser.isActive) {
    return next(
      new AppError('هذا الحساب تم تعطيله، يرجى التواصل مع إدارة المتجر / This user account has been deactivated.', 403)
    );
  }

  // 5. Check if user changed password after token was issued
  if (currentUser.changedPasswordAfter(decoded.iat)) {
    return next(
      new AppError('تم تغيير كلمة المرور مؤخراً، يرجى إعادة تسجيل الدخول بكلمة المرور الجديدة / Password was recently changed. Please log in again.', 401)
    );
  }

  // Grant access
  req.user = currentUser;
  next();
});

/**
 * Role-Based Authorization Middleware
 * Restricts route access to specified roles (customer, admin, super_admin)
 *
 * @param  {...string} roles - Permitted roles
 */
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(
        new AppError('ليس لديك صلاحيات كافية للقيام بهذه العملية / You do not have permission to perform this action.', 403)
      );
    }
    next();
  };
};
