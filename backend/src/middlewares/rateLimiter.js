import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';

export const apiRateLimiter = rateLimit({
  windowMs: env.rateLimit.windowMs,
  max: env.rateLimit.max,
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  message: {
    status: 'fail',
    statusCode: 429,
    message: 'Too many requests from this IP address, please try again later.'
  }
});

/**
 * Strict rate limiter for Authentication endpoints (login, register)
 * Protects against brute-force attacks: max 20 requests per 15 minutes
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: false,
  message: {
    status: 'fail',
    statusCode: 429,
    message: 'محاولات تسجيل دخول كثيرة جداً من هذا العنوان، يرجى المحاولة بعد 15 دقيقة / Too many authentication attempts, please try again after 15 minutes.'
  }
});

/**
 * Strict rate limiter for Password Recovery endpoints (forgot-password)
 * Protects against OTP flooding: max 5 requests per 15 minutes
 */
export const passwordResetLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: 'fail',
    statusCode: 429,
    message: 'تم تجاوز الحد المسموح به لطلبات استعادة كلمة المرور، يرجى الانتظار / Too many password reset requests, please try again later.'
  }
});
