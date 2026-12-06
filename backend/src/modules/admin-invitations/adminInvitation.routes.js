import express from 'express';
import {
  createInvitation,
  getAllInvitations,
  revokeInvitation
} from './adminInvitation.controller.js';
import { validateCreateInvitation } from '../auth/auth.validator.js';
import { authenticate, authorize } from '../../middlewares/auth.js';
import { validate } from '../../middlewares/validate.js';

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Admin Invitations (Super Admin Management)
 *   description: Cryptographic invitation code generation and lifecycle management for administrators
 */

/**
 * @swagger
 * /admin/invitations:
 *   post:
 *     summary: Generate a new admin invitation code (Super Admin Only)
 *     tags: [Admin Invitations (Super Admin Management)]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [department, expiresAt]
 *             properties:
 *               label:
 *                 type: string
 *                 example: دعوة مسؤول مخازن جديد
 *               department:
 *                 type: string
 *                 example: إدارة المخزون والطلبات
 *               usageLimit:
 *                 type: integer
 *                 default: 1
 *                 example: 3
 *               expiresAt:
 *                 type: string
 *                 format: date-time
 *                 example: "2027-12-31T23:59:59.000Z"
 *               customCode:
 *                 type: string
 *                 description: Optional custom alphanumeric code
 *                 example: REHAM-CUSTOM-INVITE-2026
 *     responses:
 *       201:
 *         description: Invitation created; plain code returned strictly once
 *       400:
 *         description: Validation error
 *       403:
 *         description: Forbidden (Requires super_admin role)
 *       409:
 *         description: Invitation code collision
 */
router.post('/', authenticate, authorize('super_admin'), validate(validateCreateInvitation), createInvitation);

/**
 * @swagger
 * /admin/invitations:
 *   get:
 *     summary: List all admin invitations (Super Admin Only)
 *     tags: [Admin Invitations (Super Admin Management)]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of invitations
 *       403:
 *         description: Forbidden (Requires super_admin role)
 */
router.get('/', authenticate, authorize('super_admin'), getAllInvitations);

/**
 * @swagger
 * /admin/invitations/{id}/revoke:
 *   patch:
 *     summary: Revoke/deactivate an invitation code (Super Admin Only)
 *     tags: [Admin Invitations (Super Admin Management)]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Invitation MongoDB ObjectId
 *     responses:
 *       200:
 *         description: Invitation revoked successfully
 *       403:
 *         description: Forbidden (Requires super_admin role)
 *       404:
 *         description: Invitation not found
 */
router.patch('/:id/revoke', authenticate, authorize('super_admin'), revokeInvitation);

export default router;
