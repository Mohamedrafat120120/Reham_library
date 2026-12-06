import express from 'express';
import { getPublicStoreSettings } from './storeSetting.controller.js';

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Store Settings (Public)
 *   description: Public storefront configuration (store info, contact, shipping rates, payment instructions, and active promotional banner)
 */

/**
 * @swagger
 * /store/settings:
 *   get:
 *     summary: Get public storefront settings (allowlisted fields only)
 *     description: Returns public store information, contact channels, social links, active governorate shipping fees, free shipping threshold, InstaPay public details, COD availability, and the specialOfferBanner strictly when isActive is true.
 *     tags: [Store Settings (Public)]
 *     responses:
 *       200:
 *         description: Public store settings retrieved successfully
 */
router.get('/', getPublicStoreSettings);

export default router;
