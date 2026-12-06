import express from 'express';
import {
  getAdminStoreSettings,
  updateAdminStoreSettings
} from './storeSetting.controller.js';
import { authenticate, authorize } from '../../middlewares/auth.js';
import { validate } from '../../middlewares/validate.js';
import { validateUpdateStoreSettings } from './storeSetting.validation.js';

const router = express.Router();

// Admin & Super Admin access
router.use(authenticate, authorize('admin', 'super_admin'));

/**
 * @swagger
 * tags:
 *   name: Store Settings (Admin)
 *   description: Centralized store configuration management (general settings for Admin; shipping & payment settings restricted to Super Admin)
 */

/**
 * @swagger
 * /admin/settings:
 *   get:
 *     summary: Retrieve full administrative store settings
 *     tags: [Store Settings (Admin)]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Complete singleton StoreSetting document
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Admin or Super Admin role required
 */
router.get('/', getAdminStoreSettings);

/**
 * @swagger
 * /admin/settings:
 *   patch:
 *     summary: Partially update store settings (with strict field allowlist & role-based sensitivity guards)
 *     description: "Admin & Super Admin may update: storeName, storeEnglishName, slogan, description, contact, socialLinks, specialOfferBanner. Super Admin ONLY may update: instaPay, cashOnDeliveryEnabled, shipping."
 *     tags: [Store Settings (Admin)]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               storeName:
 *                 type: string
 *               storeEnglishName:
 *                 type: string
 *               slogan:
 *                 type: string
 *               description:
 *                 type: string
 *               contact:
 *                 type: object
 *               socialLinks:
 *                 type: object
 *               specialOfferBanner:
 *                 type: object
 *               instaPay:
 *                 type: object
 *                 description: Super Admin only
 *               cashOnDeliveryEnabled:
 *                 type: boolean
 *                 description: Super Admin only
 *               shipping:
 *                 type: object
 *                 description: Super Admin only (supports partial governorateRates updates by id)
 *     responses:
 *       200:
 *         description: Updated store settings
 *       400:
 *         description: Validation error or unknown/disallowed fields
 *       403:
 *         description: Insufficient permissions (e.g., regular Admin attempting to edit shipping or payment settings)
 */
router.patch('/', validate(validateUpdateStoreSettings), updateAdminStoreSettings);

export default router;
