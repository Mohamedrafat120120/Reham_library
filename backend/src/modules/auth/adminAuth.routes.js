import express from 'express';
import {
  adminLogin,
  adminRegister,
  verifyInvitationCode,
  getAdminMe,
  adminLogout,
  adminForgotPassword,
  adminResetPassword
} from './adminAuth.controller.js';
import {
  validateAdminLogin,
  validateAdminRegister,
  validateVerifyInvite,
  validateForgotPassword,
  validateResetPassword
} from './auth.validator.js';
import { authenticate, authorize } from '../../middlewares/auth.js';
import { validate } from '../../middlewares/validate.js';
import { authLimiter, passwordResetLimiter } from '../../middlewares/rateLimiter.js';

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Authentication (Admin Panel)
 *   description: Admin dashboard authentication, restricted invitation registration, and password recovery
 */

/**
 * @swagger
 * /auth/admin/login:
 *   post:
 *     summary: Admin login with role verification and customer account separation
 *     tags: [Authentication (Admin Panel)]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: admin@rehamstore.com
 *               password:
 *                 type: string
 *                 example: AdminPassword2026!
 *               rememberMe:
 *                 type: boolean
 *                 default: true
 *     responses:
 *       200:
 *         description: Admin authenticated successfully
 *       401:
 *         description: Invalid credentials
 *       403:
 *         description: Customer accounts strictly forbidden from admin panel (isCustomerRejection = true)
 */
router.post('/login', authLimiter, validate(validateAdminLogin), adminLogin);

/**
 * @swagger
 * /auth/admin/register:
 *   post:
 *     summary: Register a new admin account using an authorized invitation code
 *     tags: [Authentication (Admin Panel)]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [fullName, email, password, inviteCode]
 *             properties:
 *               fullName:
 *                 type: string
 *                 example: م. أحمد خالد
 *               email:
 *                 type: string
 *                 format: email
 *                 example: manager@rehamstore.com
 *               password:
 *                 type: string
 *                 minLength: 6
 *                 example: ManagerSecret2026!
 *               inviteCode:
 *                 type: string
 *                 example: REHAM-ADMIN-INVITE-2026
 *     responses:
 *       201:
 *         description: Admin registered successfully
 *       400:
 *         description: Invalid, expired, or exhausted invitation code
 *       409:
 *         description: Email already registered
 */
router.post('/register', authLimiter, validate(validateAdminRegister), adminRegister);

/**
 * @swagger
 * /auth/admin/verify-invite:
 *   post:
 *     summary: Verify invitation code validity and retrieve department details
 *     tags: [Authentication (Admin Panel)]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [inviteCode]
 *             properties:
 *               inviteCode:
 *                 type: string
 *                 example: REHAM-ADMIN-INVITE-2026
 *     responses:
 *       200:
 *         description: Verification response with valid boolean and department info
 */
router.post('/verify-invite', validate(validateVerifyInvite), verifyInvitationCode);

/**
 * @swagger
 * /auth/admin/me:
 *   get:
 *     summary: Get current authenticated admin details
 *     tags: [Authentication (Admin Panel)]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Authenticated admin profile
 *       401:
 *         description: Not authenticated
 *       403:
 *         description: Not authorized (requires admin or super_admin role)
 */
router.get('/me', authenticate, authorize('admin', 'super_admin'), getAdminMe);

/**
 * @swagger
 * /auth/admin/logout:
 *   post:
 *     summary: Admin logout
 *     tags: [Authentication (Admin Panel)]
 *     responses:
 *       200:
 *         description: Logged out successfully
 */
router.post('/logout', adminLogout);

/**
 * @swagger
 * /auth/admin/forgot-password:
 *   post:
 *     summary: Admin password recovery request
 *     tags: [Authentication (Admin Panel)]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: admin@rehamstore.com
 *     responses:
 *       200:
 *         description: Recovery instructions dispatched
 */
router.post('/forgot-password', passwordResetLimiter, validate(validateForgotPassword), adminForgotPassword);

/**
 * @swagger
 * /auth/admin/reset-password:
 *   post:
 *     summary: Admin password reset with OTP code
 *     tags: [Authentication (Admin Panel)]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, code, newPassword]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               code:
 *                 type: string
 *               newPassword:
 *                 type: string
 *                 minLength: 6
 *     responses:
 *       200:
 *         description: Password reset successfully
 */
router.post('/reset-password', passwordResetLimiter, validate(validateResetPassword), adminResetPassword);

export default router;
