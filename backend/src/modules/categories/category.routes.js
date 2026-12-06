import express from 'express';
import { getCategories, getCategoryBySlug } from './category.controller.js';

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Categories (Storefront)
 *   description: Public product categories and taxonomy endpoints
 */

/**
 * @swagger
 * /categories:
 *   get:
 *     summary: Get all active categories with product counts
 *     tags: [Categories (Storefront)]
 *     parameters:
 *       - in: query
 *         name: group
 *         schema:
 *           type: string
 *           enum: [school_office, art_paper, services_books, seasonal_parties]
 *         description: Filter by category group
 *       - in: query
 *         name: featured
 *         schema:
 *           type: boolean
 *         description: Filter featured categories
 *     responses:
 *       200:
 *         description: List of categories with dynamic counts
 */
router.get('/', getCategories);

/**
 * @swagger
 * /categories/{slug}:
 *   get:
 *     summary: Get category details by slug, code, or alias
 *     tags: [Categories (Storefront)]
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *         description: Category slug, code, or alias
 *     responses:
 *       200:
 *         description: Category details
 *       404:
 *         description: Category not found
 */
router.get('/:slug', getCategoryBySlug);

export default router;
