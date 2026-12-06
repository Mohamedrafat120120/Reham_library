import express from 'express';
import {
  getProducts,
  getProductDetails,
  getFeaturedProducts,
  getProductsByCategory
} from './product.controller.js';
import { getProductReviews, createProductReview } from '../reviews/review.controller.js';
import { authenticate, authorize } from '../../middlewares/auth.js';
import { validate } from '../../middlewares/validate.js';
import { validateCreateReview } from '../reviews/review.validation.js';

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Products (Storefront)
 *   description: Public product catalog, book details, searching, filtering, and featured items
 */

/**
 * @swagger
 * /products:
 *   get:
 *     summary: Get published products with search, category filtering, price range, sorting, and pagination
 *     tags: [Products (Storefront)]
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search query matching name, author, SKU, or description
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         description: Category slug, code, or ID
 *       - in: query
 *         name: subcategory
 *         schema:
 *           type: string
 *         description: Subcategory name
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *           enum: [newest, price_asc, price_desc, rating, bestseller]
 *           default: newest
 *       - in: query
 *         name: minPrice
 *         schema:
 *           type: number
 *         description: Minimum effective price in EGP
 *       - in: query
 *         name: maxPrice
 *         schema:
 *           type: number
 *         description: Maximum effective price in EGP
 *       - in: query
 *         name: inStockOnly
 *         schema:
 *           type: boolean
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 12
 *     responses:
 *       200:
 *         description: Paginated products list with store pricing adapters
 */
router.get('/', getProducts);

/**
 * @swagger
 * /products/featured:
 *   get:
 *     summary: Get featured products for home page spotlight
 *     tags: [Products (Storefront)]
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: List of featured products
 */
router.get('/featured', getFeaturedProducts);

/**
 * @swagger
 * /products/category/{slug}:
 *   get:
 *     summary: Get published products belonging to a specific category
 *     tags: [Products (Storefront)]
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *         description: Category slug or code
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *           enum: [newest, price_asc, price_desc, rating, bestseller]
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 12
 *     responses:
 *       200:
 *         description: Paginated category products
 */
router.get('/category/:slug', getProductsByCategory);

/**
 * @swagger
 * /products/{productId}/reviews:
 *   get:
 *     summary: Get approved customer reviews for a product
 *     tags: [Reviews & Ratings (Customer)]
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: Paginated approved reviews and rating summary
 *       404:
 *         description: Product not found
 */
router.get('/:productId/reviews', getProductReviews);

/**
 * @swagger
 * /products/{productId}/reviews:
 *   post:
 *     summary: Submit a new rating (1-5) and comment for a product (one review per customer per product)
 *     tags: [Reviews & Ratings (Customer)]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [rating, comment]
 *             properties:
 *               rating:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 5
 *               comment:
 *                 type: string
 *                 minLength: 3
 *                 maxLength: 1000
 *     responses:
 *       201:
 *         description: Review created with server-verified purchase indicator
 *       400:
 *         description: Invalid rating or comment, or inactive product
 *       401:
 *         description: Authentication required
 *       409:
 *         description: Customer has already reviewed this product
 */
router.post(
  '/:productId/reviews',
  authenticate,
  authorize('customer'),
  validate(validateCreateReview),
  createProductReview
);

/**
 * @swagger
 * /products/{id}:
 *   get:
 *     summary: Get single product details by ID or slug
 *     tags: [Products (Storefront)]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Product MongoDB ObjectId or slug
 *     responses:
 *       200:
 *         description: Full product details with specifications and store pricing
 *       404:
 *         description: Product not found or inactive
 */
router.get('/:id', getProductDetails);

export default router;
