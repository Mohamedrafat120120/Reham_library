import assert from 'assert/strict';
import http from 'http';
import jwt from 'jsonwebtoken';
import app from '../app.js';
import { connectDB, closeDB } from '../config/database.js';
import { env } from '../config/env.js';
import { User } from '../modules/users/user.model.js';
import { Category } from '../modules/categories/category.model.js';
import { Product } from '../modules/products/product.model.js';
import { Order } from '../modules/orders/order.model.js';
import { Review } from '../modules/reviews/review.model.js';

const TEST_ID = `test_rev_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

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

async function runReviewsTestSuite() {
  console.log('==============================================================');
  console.log(' Phase 9 Verification: Reviews & Ratings API Test Suite');
  console.log('==============================================================\n');

  await connectDB();

  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}/api/v1`;

  let adminUser = null;
  let adminToken = null;
  let customerA = null;
  let customerAToken = null;
  let customerB = null;
  let customerBToken = null;
  let customerC = null;
  let customerCToken = null;

  let testCategory = null;
  let testProduct = null;
  const createdOrderIds = [];

  try {
    // -------------------------------------------------------------------------
    // SETUP: Users, Category, Product, Qualifying & Non-Qualifying Orders
    // -------------------------------------------------------------------------
    adminUser = await User.create({
      fullName: 'أدمن المراجعات',
      email: `${TEST_ID}_admin@rehamtest.local`,
      password: 'AdminPassword#2026',
      role: 'admin',
      isActive: true
    });
    adminToken = jwt.sign({ id: adminUser._id.toString(), role: 'admin' }, env.jwt.secret, { expiresIn: '1h' });

    const createCust = async (suffix, name) => {
      const u = await User.create({
        fullName: name,
        email: `${TEST_ID}_${suffix}@rehamtest.local`,
        phone: `010${Math.floor(10000000 + Math.random() * 90000000)}`,
        password: 'CustomerPassword#2026',
        role: 'customer',
        isActive: true
      });
      const token = jwt.sign({ id: u._id.toString(), role: 'customer' }, env.jwt.secret, { expiresIn: '1h' });
      return { u, token };
    };

    ({ u: customerA, token: customerAToken } = await createCust('custA', 'عميل تقييم أ'));
    ({ u: customerB, token: customerBToken } = await createCust('custB', 'عميل تقييم ب'));
    ({ u: customerC, token: customerCToken } = await createCust('custC', 'عميل تقييم ج'));

    testCategory = await Category.create({
      code: `${TEST_ID}_cat`,
      slug: `${TEST_ID.replace(/_/g, '-')}-cat`,
      name: 'تصنيف تقييمات',
      nameEn: 'Reviews Test Category',
      isActive: true
    });

    testProduct = await Product.create({
      name: 'كتاب التطوير الذاتي',
      slug: `${TEST_ID.replace(/_/g, '-')}-book`,
      sku: `REV-BK-${Date.now().toString().slice(-5)}`,
      productType: 'book',
      price: 180,
      stockQuantity: 10,
      trackInventory: true,
      status: 'active',
      images: ['https://example.com/book.jpg'],
      category: testCategory._id
    });

    // Customer A: Qualifying DELIVERED order
    const deliveredOrder = await Order.create({
      orderNumber: `REV-DEL-${Date.now().toString().slice(-6)}`,
      user: customerA._id,
      items: [
        {
          product: testProduct._id,
          productType: 'book',
          trackInventorySnapshot: true,
          name: testProduct.name,
          originalUnitPrice: 180,
          unitPrice: 180,
          quantity: 1,
          lineTotal: 180
        }
      ],
      shippingAddress: {
        fullName: customerA.fullName,
        phone: customerA.phone,
        governorateId: 'cairo',
        governorateName: 'القاهرة',
        city: 'مدينة نصر',
        address: 'شارع النصر، عمارة 10'
      },
      pricing: { subtotal: 180, discountAmount: 0, shippingFee: 35, total: 215, currency: 'EGP' },
      payment: { method: 'instapay', status: 'paid' },
      status: 'delivered'
    });
    createdOrderIds.push(deliveredOrder._id);

    // Customer B: Non-qualifying PENDING & CANCELLED orders
    const pendingOrder = await Order.create({
      orderNumber: `REV-PND-${Date.now().toString().slice(-6)}`,
      user: customerB._id,
      items: [
        {
          product: testProduct._id,
          productType: 'book',
          trackInventorySnapshot: true,
          name: testProduct.name,
          originalUnitPrice: 180,
          unitPrice: 180,
          quantity: 1,
          lineTotal: 180
        }
      ],
      shippingAddress: {
        fullName: customerB.fullName,
        phone: customerB.phone,
        governorateId: 'cairo',
        governorateName: 'القاهرة',
        city: 'المعادي',
        address: 'شارع 9، عمارة 22'
      },
      pricing: { subtotal: 180, discountAmount: 0, shippingFee: 35, total: 215, currency: 'EGP' },
      payment: { method: 'instapay', status: 'pending_verification' },
      status: 'pending'
    });
    createdOrderIds.push(pendingOrder._id);

    const api = async (path, method = 'GET', token = null, body = null) => {
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers.Authorization = `Bearer ${token}`;
      const res = await fetch(`${baseUrl}${path}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined
      });
      const json = await res.json().catch(() => ({}));
      return { status: res.status, json };
    };

    // =========================================================================
    // GROUP 1: CUSTOMER REVIEWS & VERIFIED PURCHASE TESTS
    // =========================================================================
    console.log('--- 1. Customer Reviews & Verified Purchase Tests ---');

    let reviewA = null;
    let reviewB = null;
    let reviewC = null;

    await testStep('1. Reviews: Reject guest review creation with 401 Unauthorized', async () => {
      const { status } = await api(`/products/${testProduct._id}/reviews`, 'POST', null, {
        rating: 5,
        comment: 'تقييم من زائر'
      });
      assert.equal(status, 401);
    });

    await testStep('2. Reviews: Reject ratings below 1, above 5, non-integer, and invalid comments (400)', async () => {
      const r0 = await api(`/products/${testProduct._id}/reviews`, 'POST', customerAToken, { rating: 0, comment: 'تقييم' });
      assert.equal(r0.status, 400);

      const r6 = await api(`/products/${testProduct._id}/reviews`, 'POST', customerAToken, { rating: 6, comment: 'تقييم' });
      assert.equal(r6.status, 400);

      const rFloat = await api(`/products/${testProduct._id}/reviews`, 'POST', customerAToken, { rating: 4.5, comment: 'تقييم' });
      assert.equal(rFloat.status, 400);

      const rShort = await api(`/products/${testProduct._id}/reviews`, 'POST', customerAToken, { rating: 5, comment: 'ok' });
      assert.equal(rShort.status, 400);
    });

    await testStep('3. Verified Purchase: Customer A (delivered order) gets isVerifiedPurchase = true', async () => {
      const { status, json } = await api(`/products/${testProduct._id}/reviews`, 'POST', customerAToken, {
        rating: 5,
        comment: 'كتاب رائع ومفيد جداً والتغليف ممتاز',
        status: 'pending' // must be ignored by server
      });
      assert.equal(status, 201);
      reviewA = json.data.review;
      assert.equal(reviewA.isVerifiedPurchase, true);
      assert.equal(reviewA.status, 'approved');

      const prod = await Product.findById(testProduct._id);
      assert.equal(prod.ratingAverage, 5);
      assert.equal(prod.reviewsCount, 1);
    });

    await testStep('4. Verified Purchase: Customer B (pending order) gets isVerifiedPurchase = false even if forged', async () => {
      const { status, json } = await api(`/products/${testProduct._id}/reviews`, 'POST', customerBToken, {
        rating: 3,
        comment: 'جيد لكن التوصيل تأخر قليلاً',
        isVerifiedPurchase: true // client forgery attempt!
      });
      assert.equal(status, 201);
      reviewB = json.data.review;
      assert.equal(reviewB.isVerifiedPurchase, false);

      // Average of (5 + 3) / 2 = 4, count = 2
      const prod = await Product.findById(testProduct._id);
      assert.equal(prod.ratingAverage, 4);
      assert.equal(prod.reviewsCount, 2);
    });

    await testStep('5. Reviews: Prevent duplicate review by same customer on same product (409)', async () => {
      const { status } = await api(`/products/${testProduct._id}/reviews`, 'POST', customerAToken, {
        rating: 4,
        comment: 'محاولة تقييم مكرر'
      });
      assert.equal(status, 409);
    });

    await testStep('6. Reviews: Public GET /products/:productId/reviews returns approved reviews & summary', async () => {
      const { status, json } = await api(`/products/${testProduct._id}/reviews`, 'GET');
      assert.equal(status, 200);
      assert.equal(json.reviews.length, 2);
      assert.equal(json.summary.ratingAverage, 4);
      assert.equal(json.summary.reviewsCount, 2);
    });

    await testStep('7. Reviews: Customer ownership (my-reviews, edit own, block editing another customer review)', async () => {
      const myRes = await api('/reviews/my-reviews', 'GET', customerAToken);
      assert.equal(myRes.status, 200);
      assert.equal(myRes.json.reviews.length, 1);

      // Customer B tries to edit Customer A's review -> 403
      const hijackRes = await api(`/reviews/${reviewA.id}`, 'PATCH', customerBToken, {
        rating: 1,
        comment: 'تعديل غير مصرح'
      });
      assert.equal(hijackRes.status, 403);

      // Customer B edits own review from 3 -> 4 => new average = (5 + 4)/2 = 4.5
      const editRes = await api(`/reviews/${reviewB.id}`, 'PATCH', customerBToken, {
        rating: 4,
        comment: 'تم التحديث: كتاب جيد جداً'
      });
      assert.equal(editRes.status, 200);
      assert.equal(editRes.json.data.review.rating, 4);

      const prod = await Product.findById(testProduct._id);
      assert.equal(prod.ratingAverage, 4.5);
      assert.equal(prod.reviewsCount, 2);
    });

    // =========================================================================
    // GROUP 2: ADMIN MODERATION & RATING AGGREGATION TESTS
    // =========================================================================
    console.log('\n--- 2. Admin Moderation & Rating Aggregation Tests ---');

    await testStep('8. Moderation: Customer token rejected from /admin/reviews with 403', async () => {
      const { status } = await api('/admin/reviews', 'GET', customerAToken);
      assert.equal(status, 403);
    });

    await testStep('9. Moderation: Admin lists, filters, hides & rejects reviews excluding them from aggregate', async () => {
      // Customer C adds a 1-star review (average becomes (5 + 4 + 1)/3 = 3.33, count = 3)
      const cRes = await api(`/products/${testProduct._id}/reviews`, 'POST', customerCToken, {
        rating: 1,
        comment: 'تعليق مخالف غير لائق'
      });
      assert.equal(cRes.status, 201);
      reviewC = cRes.json.data.review;

      let prod = await Product.findById(testProduct._id);
      assert.equal(prod.reviewsCount, 3);
      assert.equal(prod.ratingAverage, 3.33);

      // Admin hides reviewC -> average returns to 4.5, count = 2
      const hideRes = await api(`/admin/reviews/${reviewC.id}/status`, 'PATCH', adminToken, {
        status: 'hidden'
      });
      assert.equal(hideRes.status, 200);
      assert.equal(hideRes.json.data.review.status, 'hidden');
      assert.ok(hideRes.json.data.review.moderatedAt);

      prod = await Product.findById(testProduct._id);
      assert.equal(prod.reviewsCount, 2);
      assert.equal(prod.ratingAverage, 4.5);

      // Public endpoint now only returns 2 approved reviews
      const pubRes = await api(`/products/${testProduct._id}/reviews`, 'GET');
      assert.equal(pubRes.json.reviews.length, 2);

      // Admin rejects reviewB -> average becomes 5, count = 1
      const rejRes = await api(`/admin/reviews/${reviewB.id}/status`, 'PATCH', adminToken, {
        status: 'rejected'
      });
      assert.equal(rejRes.status, 200);
      prod = await Product.findById(testProduct._id);
      assert.equal(prod.reviewsCount, 1);
      assert.equal(prod.ratingAverage, 5);

      // Admin filter by status=hidden
      const listHidden = await api(`/admin/reviews?status=hidden&productId=${testProduct._id}`, 'GET', adminToken);
      assert.equal(listHidden.status, 200);
      assert.equal(listHidden.json.reviews.length, 1);
    });

    await testStep('10. Aggregation: Deleting all approved reviews resets Product ratingAverage & reviewsCount to 0', async () => {
      // Customer A deletes own review
      const delA = await api(`/reviews/${reviewA.id}`, 'DELETE', customerAToken);
      assert.equal(delA.status, 200);

      const prod = await Product.findById(testProduct._id);
      assert.equal(prod.reviewsCount, 0);
      assert.equal(prod.ratingAverage, 0);

      // Admin deletes remaining reviews
      const delB = await api(`/admin/reviews/${reviewB.id}`, 'DELETE', adminToken);
      assert.equal(delB.status, 200);
      const delC = await api(`/admin/reviews/${reviewC.id}`, 'DELETE', adminToken);
      assert.equal(delC.status, 200);
    });

    await testStep('11. Aggregation: Concurrent review creations preserve accurate ratingAverage & reviewsCount', async () => {
      const [r1, r2, r3] = await Promise.all([
        api(`/products/${testProduct._id}/reviews`, 'POST', customerAToken, { rating: 5, comment: 'ممتاز جداً' }),
        api(`/products/${testProduct._id}/reviews`, 'POST', customerBToken, { rating: 4, comment: 'جيد جداً' }),
        api(`/products/${testProduct._id}/reviews`, 'POST', customerCToken, { rating: 3, comment: 'مقبول' })
      ]);
      assert.equal(r1.status, 201);
      assert.equal(r2.status, 201);
      assert.equal(r3.status, 201);

      const prod = await Product.findById(testProduct._id);
      assert.equal(prod.reviewsCount, 3);
      assert.equal(prod.ratingAverage, 4); // (5+4+3)/3 = 4
    });
  } finally {
    // -------------------------------------------------------------------------
    // CLEANUP: Remove only isolated test records
    // -------------------------------------------------------------------------
    console.log('\n--- Cleaning Up Isolated Test Data ---');
    const userIds = [adminUser?._id, customerA?._id, customerB?._id, customerC?._id].filter(Boolean);

    const delReviews = testProduct?._id ? await Review.deleteMany({ product: testProduct._id }) : { deletedCount: 0 };
    const delOrders = createdOrderIds.length ? await Order.deleteMany({ _id: { $in: createdOrderIds } }) : { deletedCount: 0 };
    const delProd = testProduct?._id ? await Product.deleteOne({ _id: testProduct._id }) : { deletedCount: 0 };
    const delCat = testCategory?._id ? await Category.deleteOne({ _id: testCategory._id }) : { deletedCount: 0 };
    const delUsers = userIds.length ? await User.deleteMany({ _id: { $in: userIds } }) : { deletedCount: 0 };

    console.log(
      `Cleaned up ${delUsers.deletedCount} users, ${delReviews.deletedCount} reviews, ${delOrders.deletedCount} orders, ${delProd.deletedCount} product, ${delCat.deletedCount} category.`
    );

    await new Promise((resolve) => server.close(resolve));
    await closeDB();
  }

  console.log('\n==============================================================');
  console.log(` Test Summary: ${results.passed} PASSED | ${results.failed} FAILED`);
  console.log('==============================================================');

  if (results.failed > 0) {
    process.exit(1);
  }
}

runReviewsTestSuite().catch((err) => {
  console.error('Fatal error in Reviews & Ratings test suite:', err);
  process.exit(1);
});
