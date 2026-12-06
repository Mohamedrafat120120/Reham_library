import express from 'express';
import {
  registerCustomer,
  login,
  getMe,
  logout,
  forgotPassword,
  resetPassword,
  changePassword,
  updateProfile
} from './auth.controller.js';
import {
  validateCustomerRegister,
  validateCustomerLogin,
  validateForgotPassword,
  validateResetPassword,
  validateChangePassword
} from './auth.validator.js';
import { authenticate } from '../../middlewares/auth.js';
import { validate } from '../../middlewares/validate.js';
import { authLimiter, passwordResetLimiter } from '../../middlewares/rateLimiter.js';

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Authentication (Customer Store)
 *   description: Customer registration, login, profile management, and password recovery
 */

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: Register a new customer account
 *     tags: [Authentication (Customer Store)]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [fullName, email, phone, password]
 *             properties:
 *               fullName:
 *                 type: string
 *                 example: أحمد محمد علي
 *               email:
 *                 type: string
 *                 format: email
 *                 example: ahmed@example.com
 *               phone:
 *                 type: string
 *                 example: "01012345678"
 *               password:
 *                 type: string
 *                 minLength: 6
 *                 example: Password123
 *     responses:
 *       201:
 *         description: Customer account registered successfully
 *       400:
 *         description: Validation error
 *       409:
 *         description: Email or phone already registered
 */
router.post('/register', authLimiter, validate(validateCustomerRegister), registerCustomer);

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Customer / General login using email or phone number
 *     tags: [Authentication (Customer Store)]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [emailOrPhone, password]
 *             properties:
 *               emailOrPhone:
 *                 type: string
 *                 example: user@example.com
 *               password:
 *                 type: string
 *                 example: Password123
 *               rememberMe:
 *                 type: boolean
 *                 default: true
 *     responses:
 *       200:
 *         description: Logged in successfully with JWT token and user profile
 *       401:
 *         description: Invalid credentials
 *       403:
 *         description: Account is deactivated
 */
router.post('/login', authLimiter, validate(validateCustomerLogin), login);

/**
 * @swagger
 * /auth/me:
 *   get:
 *     summary: Get currently authenticated user profile
 *     tags: [Authentication (Customer Store)]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Current user profile
 *       401:
 *         description: Not authenticated
 */
router.get('/me', authenticate, getMe);

/**
 * @swagger
 * /auth/logout:
 *   post:
 *     summary: Logout current user
 *     tags: [Authentication (Customer Store)]
 *     responses:
 *       200:
 *         description: Logged out successfully
 */
router.post('/logout', logout);

/**
 * @swagger
 * /auth/forgot-password:
 *   post:
 *     summary: Request password reset OTP code
 *     tags: [Authentication (Customer Store)]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [emailOrPhone]
 *             properties:
 *               emailOrPhone:
 *                 type: string
 *                 example: user@example.com
 *     responses:
 *       200:
 *         description: OTP code sent (or generic success to prevent enumeration)
 *       429:
 *         description: Too many requests
 */
router.post('/forgot-password', passwordResetLimiter, validate(validateForgotPassword), forgotPassword);

/**
 * @swagger
 * /auth/reset-password:
 *   post:
 *     summary: Reset password using verification code
 *     tags: [Authentication (Customer Store)]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [emailOrPhone, code, newPassword]
 *             properties:
 *               emailOrPhone:
 *                 type: string
 *                 example: user@example.com
 *               code:
 *                 type: string
 *                 example: "123456"
 *               newPassword:
 *                 type: string
 *                 minLength: 6
 *                 example: NewSecretPassword#2026
 *     responses:
 *       200:
 *         description: Password reset successfully
 *       400:
 *         description: Invalid or expired reset code
 */
router.post('/reset-password', passwordResetLimiter, validate(validateResetPassword), resetPassword);

/**
 * @swagger
 * /auth/change-password:
 *   put:
 *     summary: Change password while logged in
 *     tags: [Authentication (Customer Store)]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [currentPassword, newPassword]
 *             properties:
 *               currentPassword:
 *                 type: string
 *                 example: OldPassword123
 *               newPassword:
 *                 type: string
 *                 minLength: 6
 *                 example: NewPassword123
 *     responses:
 *       200:
 *         description: Password updated successfully
 *       400:
 *         description: Incorrect current password
 *       401:
 *         description: Not authenticated
 */
router.put('/change-password', authenticate, validate(validateChangePassword), changePassword);

/**
 * @swagger
 * /auth/profile:
 *   put:
 *     summary: Update profile details (name, phone, default shipping address)
 *     tags: [Authentication (Customer Store)]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               fullName:
 *                 type: string
 *               phone:
 *                 type: string
 *               defaultShippingAddress:
 *                 type: object
 *     responses:
 *       200:
 *         description: Profile updated successfully
 *       401:
 *         description: Not authenticated
 */
router.put('/profile', authenticate, updateProfile);

export default router;
