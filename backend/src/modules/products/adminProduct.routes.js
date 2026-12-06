import express from 'express';
import {
  adminGetProducts,
  adminGetProductById,
  adminCreateProduct,
  adminUpdateProduct,
  adminDeleteProduct
} from './product.controller.js';
import { validateCreateProduct, validateUpdateProduct } from './product.validation.js';
import { authenticate, authorize } from '../../middlewares/auth.js';
import { validate } from '../../middlewares/validate.js';

const router = express.Router();

// Enforce admin/super_admin authentication on all administrative product routes
router.use(authenticate, authorize('admin', 'super_admin'));

/**
 * @swagger
 * tags:
 *   name: Products (Admin Management)
 *   description: Administrative product inventory, stock tracking, and catalog management
 */

/**
 * @swagger
 * /admin/products:
 *   get:
 *     summary: List all products with admin metrics, stock filters, and pagination (Admin Only)
 *     tags: [Products (Admin Management)]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search by name, SKU, or description
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         description: Category ID or code
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [all, active, draft, low_stock, out_of_stock, archived]
 *           default: all
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *     responses:
 *       200:
 *         description: Paginated admin products list
 *       403:
 *         description: Forbidden (Requires admin role)
 */
router.get('/', adminGetProducts);

/**
 * @swagger
 * /admin/products/{id}:
 *   get:
 *     summary: Get full product details by ID (Admin Only)
 *     tags: [Products (Admin Management)]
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
 *         description: Admin product details
 *       404:
 *         description: Product not found
 */
router.get('/:id', adminGetProductById);

/**
 * @swagger
 * /admin/products:
 *   post:
 *     summary: Create a new product (Admin Only)
 *     tags: [Products (Admin Management)]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, price, categoryId]
 *             properties:
 *               name:
 *                 type: string
 *                 example: قلم جاف أزرق يوني بول 0.7 مم
 *               nameEn:
 *                 type: string
 *                 example: Uni-ball Gel Pen 0.7mm Blue
 *               price:
 *                 type: number
 *                 example: 35
 *               discountPrice:
 *                 type: number
 *                 nullable: true
 *                 example: 28
 *               categoryId:
 *                 type: string
 *                 example: pens_writing
 *               subcategory:
 *                 type: string
 *                 example: أقلام جاف
 *               stockQuantity:
 *                 type: integer
 *                 example: 50
 *               sku:
 *                 type: string
 *                 example: RHM-PEN-01
 *               productType:
 *                 type: string
 *                 enum: [book, stationery, supply, gift, service]
 *                 default: stationery
 *               status:
 *                 type: string
 *                 enum: [active, draft, out_of_stock, archived]
 *                 default: active
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["https://images.unsplash.com/photo-1585336261026-77884d436a5a"]
 *     responses:
 *       201:
 *         description: Product created successfully
 *       400:
 *         description: Validation error (e.g. discountPrice >= price, negative stock)
 *       409:
 *         description: SKU collision
 */
router.post('/', validate(validateCreateProduct), adminCreateProduct);

/**
 * @swagger
 * /admin/products/{id}:
 *   patch:
 *     summary: Update an existing product (Admin Only)
 *     tags: [Products (Admin Management)]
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
 *         description: Product updated successfully
 *       400:
 *         description: Validation error
 *       404:
 *         description: Product not found
 */
router.patch('/:id', validate(validateUpdateProduct), adminUpdateProduct);

/**
 * @swagger
 * /admin/products/{id}:
 *   delete:
 *     summary: Delete a product (Admin Only)
 *     tags: [Products (Admin Management)]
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
 *         description: Product deleted successfully
 *       404:
 *         description: Product not found
 */
router.delete('/:id', adminDeleteProduct);

export default router;
