import express from 'express';
import {
  adminGetCategories,
  adminGetCategoryById,
  adminCreateCategory,
  adminUpdateCategory,
  adminDeleteCategory
} from './category.controller.js';
import { validateCreateCategory, validateUpdateCategory } from './category.validation.js';
import { authenticate, authorize } from '../../middlewares/auth.js';
import { validate } from '../../middlewares/validate.js';

const router = express.Router();

// Enforce admin/super_admin authentication on all administrative category routes
router.use(authenticate, authorize('admin', 'super_admin'));

/**
 * @swagger
 * tags:
 *   name: Categories (Admin Management)
 *   description: Administrative category taxonomy management endpoints
 */

/**
 * @swagger
 * /admin/categories:
 *   get:
 *     summary: List all categories including inactive ones (Admin Only)
 *     tags: [Categories (Admin Management)]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Full categories list
 *       403:
 *         description: Forbidden (Requires admin role)
 */
router.get('/', adminGetCategories);

/**
 * @swagger
 * /admin/categories/{id}:
 *   get:
 *     summary: Get category details by ID or code (Admin Only)
 *     tags: [Categories (Admin Management)]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Category details
 *       404:
 *         description: Category not found
 */
router.get('/:id', adminGetCategoryById);

/**
 * @swagger
 * /admin/categories:
 *   post:
 *     summary: Create a new category (Admin Only)
 *     tags: [Categories (Admin Management)]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, nameEn]
 *             properties:
 *               name:
 *                 type: string
 *                 example: أدوات ومستلزمات فنية
 *               nameEn:
 *                 type: string
 *                 example: Art & Craft Supplies
 *               code:
 *                 type: string
 *                 example: art_craft_supplies
 *               slug:
 *                 type: string
 *                 example: art-craft-supplies
 *               image:
 *                 type: string
 *                 example: https://images.unsplash.com/photo-1513364776144-60967b0f800f
 *               subcategories:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: [ألوان مائية, كراسات رسم, فرش تلوين]
 *     responses:
 *       201:
 *         description: Category created successfully
 *       400:
 *         description: Validation error
 *       409:
 *         description: Slug or code collision
 */
router.post('/', validate(validateCreateCategory), adminCreateCategory);

/**
 * @swagger
 * /admin/categories/{id}:
 *   patch:
 *     summary: Update an existing category (Admin Only)
 *     tags: [Categories (Admin Management)]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Category updated successfully
 *       404:
 *         description: Category not found
 */
router.patch('/:id', validate(validateUpdateCategory), adminUpdateCategory);

/**
 * @swagger
 * /admin/categories/{id}:
 *   delete:
 *     summary: Safely delete a category (rejected if products are assigned)
 *     tags: [Categories (Admin Management)]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Category deleted successfully
 *       400:
 *         description: Deletion rejected because products are assigned to this category
 *       404:
 *         description: Category not found
 */
router.delete('/:id', adminDeleteCategory);

export default router;
