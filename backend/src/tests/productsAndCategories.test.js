import assert from 'assert/strict';
import http from 'http';
import jwt from 'jsonwebtoken';
import app from '../app.js';
import { connectDB, closeDB } from '../config/database.js';
import { env } from '../config/env.js';
import { User } from '../modules/users/user.model.js';
import { Category } from '../modules/categories/category.model.js';
import { Product } from '../modules/products/product.model.js';

const TEST_ID = `test_pnc_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
const TEST_CATEGORY_CODE = `${TEST_ID}_cat`;
const TEST_CATEGORY_SLUG = `${TEST_ID.replace(/_/g, '-')}-cat`;
const TEST_SKU = `TEST-SKU-${Date.now().toString().slice(-6)}`;

const results = {
  passed: 0,
  failed: 0,
  details: []
};

async function testStep(name, fn) {
  try {
    await fn();
    results.passed += 1;
    results.details.push({ status: 'PASS', name });
    console.log(`✅ PASS: ${name}`);
  } catch (err) {
    results.failed += 1;
    results.details.push({ status: 'FAIL', name, error: err.message });
    console.error(`❌ FAIL: ${name} -> ${err.message}`);
  }
}

async function runProductsAndCategoriesTestSuite() {
  console.log('==============================================================');
  console.log(' Phase 5 Verification: Products & Categories API Test Suite');
  console.log('==============================================================\n');

  await connectDB();

  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}/api/v1`;

  let adminUser = null;
  let adminToken = null;
  let customerUser = null;
  let customerToken = null;

  let createdCategoryId = null;
  let createdProductId = null;

  try {
    // -------------------------------------------------------------------------
    // SETUP: Create isolated test Admin and Customer
    // -------------------------------------------------------------------------
    adminUser = await User.create({
      fullName: 'مدير منتجات تجريبي',
      email: `${TEST_ID}_admin@rehamtest.local`,
      password: 'AdminPassword#2026',
      role: 'admin',
      department: 'إدارة الكتالوج',
      isActive: true
    });
    adminToken = jwt.sign({ id: adminUser._id.toString(), role: 'admin' }, env.jwt.secret, { expiresIn: '1h' });

    customerUser = await User.create({
      fullName: 'عميل متجر تجريبي',
      email: `${TEST_ID}_cust@rehamtest.local`,
      phone: `010${Math.floor(10000000 + Math.random() * 90000000)}`,
      password: 'CustomerPassword#2026',
      role: 'customer',
      isActive: true
    });
    customerToken = jwt.sign({ id: customerUser._id.toString(), role: 'customer' }, env.jwt.secret, { expiresIn: '1h' });

    // -------------------------------------------------------------------------
    // GROUP 1: CATEGORIES APIS
    // -------------------------------------------------------------------------
    console.log('\n--- 1. Categories Management Tests ---');

    // 1. Public Categories Listing
    await testStep('1. Categories: Public listing returns 200 and categories array with counts', async () => {
      const res = await fetch(`${baseUrl}/categories`);
      const body = await res.json();
      assert.equal(res.status, 200);
      assert.equal(body.status, 'success');
      assert.ok(Array.isArray(body.data.categories));
      assert.ok(body.data.categories.length >= 10, 'Canonical 10 categories should exist');
      const first = body.data.categories[0];
      assert.ok(first.name && first.slug);
      assert.ok(typeof first.count === 'number');
    });

    // 2. Public Category Details by Slug
    await testStep('2. Categories: Public details by slug returns 200 and category details', async () => {
      const res = await fetch(`${baseUrl}/categories/pens-writing`);
      const body = await res.json();
      assert.equal(res.status, 200);
      assert.equal(body.data.category.slug, 'pens-writing');
      assert.ok(body.data.category.name);
    });

    // 3. Public Category Details Unknown Slug
    await testStep('3. Categories: Unknown slug returns 404 Not Found', async () => {
      const res = await fetch(`${baseUrl}/categories/non-existent-category-slug-xyz`);
      assert.equal(res.status, 404);
    });

    // 4. Admin Category Creation
    await testStep('4. Categories: Admin creates category with subcategories returns 201', async () => {
      const res = await fetch(`${baseUrl}/admin/categories`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify({
          name: 'قسم تجريبي للمنتجات الإبداعية',
          nameEn: 'Test Creative Arts',
          code: TEST_CATEGORY_CODE,
          slug: TEST_CATEGORY_SLUG,
          description: 'وصف القسم التجريبي',
          subcategories: ['رسم زيتي', 'ألوان أكريليك'],
          group: 'art_paper',
          isFeatured: true
        })
      });

      const body = await res.json();
      assert.equal(res.status, 201, `Expected 201, got ${res.status}: ${JSON.stringify(body)}`);
      assert.equal(body.data.category.code, TEST_CATEGORY_CODE);
      assert.equal(body.data.category.slug, TEST_CATEGORY_SLUG);
      createdCategoryId = body.data.category._id;
    });

    // 5. Duplicate Slug Rejection
    await testStep('5. Categories: Duplicate slug returns 409 Conflict', async () => {
      const res = await fetch(`${baseUrl}/admin/categories`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify({
          name: 'قسم مكرر الـ slug',
          nameEn: 'Duplicate Slug Test',
          code: `${TEST_CATEGORY_CODE}_dup`,
          slug: TEST_CATEGORY_SLUG
        })
      });

      assert.equal(res.status, 409);
    });

    // 6. Validation Error (empty name)
    await testStep('6. Categories: Invalid category payload returns 400 Bad Request', async () => {
      const res = await fetch(`${baseUrl}/admin/categories`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify({
          name: ' ', // Invalid
          nameEn: 'Valid Name'
        })
      });

      assert.equal(res.status, 400);
    });

    // 7. Admin Category Update
    await testStep('7. Categories: Admin updates category returns 200', async () => {
      const res = await fetch(`${baseUrl}/admin/categories/${createdCategoryId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify({
          name: 'قسم تجريبي معدل بالكامل',
          shortName: 'قسم معدل'
        })
      });

      const body = await res.json();
      assert.equal(res.status, 200);
      assert.equal(body.data.category.name, 'قسم تجريبي معدل بالكامل');
    });

    // 8. Unauthorized & Customer Access Rejection
    await testStep('8. Categories: Customer token is rejected from admin category endpoints (403)', async () => {
      const res = await fetch(`${baseUrl}/admin/categories`, {
        headers: { Authorization: `Bearer ${customerToken}` }
      });
      assert.equal(res.status, 403);
    });

    // -------------------------------------------------------------------------
    // GROUP 2: PRODUCTS APIS
    // -------------------------------------------------------------------------
    console.log('\n--- 2. Products Management Tests ---');

    // 9. Admin Product Creation with Pricing
    await testStep('9. Products: Admin creates product with base & discount price returns 201', async () => {
      const res = await fetch(`${baseUrl}/admin/products`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify({
          name: 'دفتر رسم فاخر بالألوان المائية',
          nameEn: 'Premium Watercolor Sketchbook',
          price: 250,
          discountPrice: 200, // Valid: discountPrice < price
          categoryId: createdCategoryId,
          subcategory: 'رسم زيتي',
          stockQuantity: 25,
          sku: TEST_SKU,
          productType: 'stationery',
          status: 'active',
          isFeatured: true,
          description: 'دفتر احترافي للرسم والوسائط المائية مع ورق قطني 300 جرام',
          images: ['https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c']
        })
      });

      const body = await res.json();
      assert.equal(res.status, 201, `Expected 201, got ${res.status}: ${JSON.stringify(body)}`);
      assert.equal(body.data.product.price, 250);
      assert.equal(body.data.product.discountPrice, 200);
      assert.equal(body.data.product.stockQuantity, 25);
      assert.equal(body.data.product.sku, TEST_SKU);
      createdProductId = body.data.product._id || body.data.product.id;
    });

    // 10. Discount Price >= Base Price Rejected
    await testStep('10. Products: discountPrice >= price is rejected with 400 Bad Request', async () => {
      const res = await fetch(`${baseUrl}/admin/products`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify({
          name: 'منتج بخصم غير منطقي',
          price: 100,
          discountPrice: 150, // Invalid: discountPrice > price
          categoryId: createdCategoryId
        })
      });

      assert.equal(res.status, 400);
    });

    // 11. Negative Stock Rejected
    await testStep('11. Products: Negative stock quantity is rejected with 400', async () => {
      const res = await fetch(`${baseUrl}/admin/products`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify({
          name: 'منتج بمخزون سالب',
          price: 100,
          stockQuantity: -5,
          categoryId: createdCategoryId
        })
      });

      assert.equal(res.status, 400);
    });

    // 12. Invalid Category Reference Rejected
    await testStep('12. Products: Non-existent categoryId is rejected with 400', async () => {
      const res = await fetch(`${baseUrl}/admin/products`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify({
          name: 'منتج بقسم غير موجود',
          price: 100,
          categoryId: 'non_existent_category_code_123'
        })
      });

      assert.equal(res.status, 400);
    });

    // 13. Duplicate SKU Rejection
    await testStep('13. Products: Duplicate SKU is rejected with 409 Conflict', async () => {
      const res = await fetch(`${baseUrl}/admin/products`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify({
          name: 'منتج بـ SKU مكرر',
          price: 100,
          sku: TEST_SKU, // Duplicate SKU
          categoryId: createdCategoryId
        })
      });

      assert.equal(res.status, 409);
    });

    // 14. Public Store Product Listing with Pricing Serializer
    await testStep('14. Products: Public listing maps store pricing (price = 200 sale, oldPrice = 250 base)', async () => {
      const res = await fetch(`${baseUrl}/products?category=${TEST_CATEGORY_SLUG}`);
      const body = await res.json();
      assert.equal(res.status, 200);
      assert.equal(body.status, 'success');
      assert.ok(body.products.length >= 1);

      const found = body.products.find((p) => p.sku === TEST_SKU);
      assert.ok(found, 'Created test product must appear in public store');
      assert.equal(found.price, 200, 'Store price must be effective sale price');
      assert.equal(found.oldPrice, 250, 'Store oldPrice must be original base price');
      assert.equal(found.isSpecialOffer, true);
      assert.equal(found.inStock, true);
    });

    // 15. Store /books Endpoint Alias Compatibility
    await testStep('15. Products: /books endpoint alias works identically for Storefront', async () => {
      const res = await fetch(`${baseUrl}/books?category=${TEST_CATEGORY_SLUG}`);
      const body = await res.json();
      assert.equal(res.status, 200);
      assert.ok(Array.isArray(body.books));
      assert.ok(body.books.some((b) => b.sku === TEST_SKU));
    });

    // 16. Public Product Details by ID
    await testStep('16. Products: Public details by ID returns 200 with full details', async () => {
      const res = await fetch(`${baseUrl}/products/${createdProductId}`);
      const body = await res.json();
      assert.equal(res.status, 200);
      assert.equal(body.data.product.price, 200);
      assert.equal(body.data.product.oldPrice, 250);
      assert.equal(body.data.product.name, 'دفتر رسم فاخر بالألوان المائية');
    });

    // 17. Public Featured Products
    await testStep('17. Products: Public /products/featured returns only featured active products', async () => {
      const res = await fetch(`${baseUrl}/products/featured`);
      const body = await res.json();
      assert.equal(res.status, 200);
      assert.ok(body.products.every((p) => p.isFeatured === true));
    });

    // 18. Category Filtering by Slug
    await testStep('18. Products: /products/category/:slug filters products accurately', async () => {
      const res = await fetch(`${baseUrl}/products/category/${TEST_CATEGORY_SLUG}`);
      const body = await res.json();
      assert.equal(res.status, 200);
      assert.ok(body.products.length >= 1);
      assert.ok(body.products.every((p) => p.categoryId === TEST_CATEGORY_CODE || p.categoryId === TEST_CATEGORY_SLUG));
    });

    // 19. Search Functionality
    await testStep('19. Products: Search query matches product name and SKU', async () => {
      const res = await fetch(`${baseUrl}/products?search=${encodeURIComponent('المائية')}`);
      const body = await res.json();
      assert.equal(res.status, 200);
      assert.ok(body.products.some((p) => p.sku === TEST_SKU));
    });

    // 20. Price Sorting & Pagination
    await testStep('20. Products: Pagination and sorting returns structured metadata', async () => {
      const res = await fetch(`${baseUrl}/products?sort=price_desc&page=1&limit=5`);
      const body = await res.json();
      assert.equal(res.status, 200);
      assert.equal(body.page, 1);
      assert.equal(body.limit, 5);
      assert.ok(typeof body.total === 'number');
      assert.ok(typeof body.totalPages === 'number');
      assert.ok(typeof body.hasMore === 'boolean');
    });

    // 21. Admin Product Updating
    await testStep('21. Products: Admin updates product stock and prices returns 200', async () => {
      const res = await fetch(`${baseUrl}/admin/products/${createdProductId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify({
          stockQuantity: 40,
          price: 300,
          discountPrice: 240
        })
      });

      const body = await res.json();
      assert.equal(res.status, 200);
      assert.equal(body.data.product.stockQuantity, 40);
      assert.equal(body.data.product.price, 300);
      assert.equal(body.data.product.discountPrice, 240);
    });

    // 22. Customer Blocked from Admin Products Endpoints
    await testStep('22. Products: Customer token rejected from /admin/products with 403', async () => {
      const res = await fetch(`${baseUrl}/admin/products`, {
        headers: { Authorization: `Bearer ${customerToken}` }
      });
      assert.equal(res.status, 403);
    });

    // 23. Safe Category Deletion: Blocked when Products are Assigned
    await testStep('23. Safe Deletion: Cannot delete category while products are assigned (400)', async () => {
      const res = await fetch(`${baseUrl}/admin/categories/${createdCategoryId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` }
      });

      assert.equal(res.status, 400);
      const body = await res.json();
      assert.ok(body.message.includes('لا يمكن حذف') || body.message.includes('Cannot delete'));
    });

    // 24. Admin Product Deletion
    await testStep('24. Products: Admin deletes product returns 200', async () => {
      const res = await fetch(`${baseUrl}/admin/products/${createdProductId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` }
      });

      assert.equal(res.status, 200);
      const verifyDeleted = await Product.findById(createdProductId);
      assert.equal(verifyDeleted, null);
    });

    // 25. Safe Category Deletion: Succeeds when 0 Products Reference it
    await testStep('25. Safe Deletion: Category deleted successfully once products are removed (200)', async () => {
      const res = await fetch(`${baseUrl}/admin/categories/${createdCategoryId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` }
      });

      assert.equal(res.status, 200);
      const verifyDeletedCat = await Category.findById(createdCategoryId);
      assert.equal(verifyDeletedCat, null);
    });

  } finally {
    // -------------------------------------------------------------------------
    // CLEANUP: Isolated test data purge
    // -------------------------------------------------------------------------
    console.log('\n--- Cleaning Up Isolated Test Data ---');
    try {
      const deletedUsers = await User.deleteMany({ email: { $regex: TEST_ID } });
      const deletedProducts = await Product.deleteMany({
        $or: [
          { sku: TEST_SKU },
          { slug: { $regex: TEST_ID } }
        ]
      });
      const deletedCats = await Category.deleteMany({
        $or: [
          { code: TEST_CATEGORY_CODE },
          { slug: TEST_CATEGORY_SLUG }
        ]
      });
      console.log(`Cleaned up ${deletedUsers.deletedCount} users, ${deletedProducts.deletedCount} products, and ${deletedCats.deletedCount} categories.`);
    } catch (cleanupErr) {
      console.error('Cleanup error:', cleanupErr.message);
    }

    server.close();
    await closeDB();
  }

  console.log('\n==============================================================');
  console.log(` Test Summary: ${results.passed} PASSED | ${results.failed} FAILED`);
  console.log('==============================================================');

  if (results.failed > 0) {
    process.exit(1);
  }
  process.exit(0);
}

runProductsAndCategoriesTestSuite().catch((err) => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
