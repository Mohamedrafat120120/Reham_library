import assert from 'assert/strict';
import http from 'http';
import jwt from 'jsonwebtoken';
import app from '../app.js';
import { connectDB, closeDB } from '../config/database.js';
import { env } from '../config/env.js';
import { User } from '../modules/users/user.model.js';
import { Category } from '../modules/categories/category.model.js';
import { Product } from '../modules/products/product.model.js';
import { Cart } from '../modules/carts/cart.model.js';
import { Order } from '../modules/orders/order.model.js';
import { Coupon } from '../modules/coupons/coupon.model.js';
import { StoreSetting, STORE_SETTING_SINGLETON_KEY } from '../modules/store-settings/storeSetting.model.js';

const TEST_ID = `test_cpn_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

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

async function runCouponsTestSuite() {
  console.log('==============================================================');
  console.log(' Phase 8 Verification: Coupons & Promotions API Test Suite');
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

  let catBooks = null;
  let catPens = null;
  let prodBook = null;
  let prodPen = null;
  let prodLowStock = null;

  const createdCouponIds = [];
  const createdOrderIds = [];

  try {
    // -------------------------------------------------------------------------
    // SETUP: Users, Categories, Products
    // -------------------------------------------------------------------------
    adminUser = await User.create({
      fullName: 'أدمن الكوبونات',
      email: `${TEST_ID}_admin@rehamtest.local`,
      password: 'AdminPassword#2026',
      role: 'admin',
      isActive: true
    });
    adminToken = jwt.sign({ id: adminUser._id.toString(), role: 'admin' }, env.jwt.secret, { expiresIn: '1h' });

    customerA = await User.create({
      fullName: 'عميل كوبون أ',
      email: `${TEST_ID}_custA@rehamtest.local`,
      phone: `010${Math.floor(10000000 + Math.random() * 90000000)}`,
      password: 'CustomerPassword#2026',
      role: 'customer',
      isActive: true
    });
    customerAToken = jwt.sign({ id: customerA._id.toString(), role: 'customer' }, env.jwt.secret, { expiresIn: '1h' });

    customerB = await User.create({
      fullName: 'عميل كوبون ب',
      email: `${TEST_ID}_custB@rehamtest.local`,
      phone: `011${Math.floor(10000000 + Math.random() * 90000000)}`,
      password: 'CustomerPassword#2026',
      role: 'customer',
      isActive: true
    });
    customerBToken = jwt.sign({ id: customerB._id.toString(), role: 'customer' }, env.jwt.secret, { expiresIn: '1h' });

    catBooks = await Category.create({
      code: `${TEST_ID}_books`,
      slug: `${TEST_ID.replace(/_/g, '-')}-books`,
      name: 'كتب كوبون',
      nameEn: 'Coupon Books',
      isActive: true
    });

    catPens = await Category.create({
      code: `${TEST_ID}_pens`,
      slug: `${TEST_ID.replace(/_/g, '-')}-pens`,
      name: 'أقلام كوبون',
      nameEn: 'Coupon Pens',
      isActive: true
    });

    // Book: price = 200 EGP
    prodBook = await Product.create({
      name: 'كتاب البرمجة الحديثة',
      slug: `${TEST_ID.replace(/_/g, '-')}-book`,
      sku: `CPN-BK-${Date.now().toString().slice(-5)}`,
      productType: 'book',
      price: 200,
      stockQuantity: 20,
      trackInventory: true,
      status: 'active',
      images: ['https://example.com/book.jpg'],
      category: catBooks._id
    });

    // Pen: price = 100 EGP
    prodPen = await Product.create({
      name: 'طقم أقلام خط',
      slug: `${TEST_ID.replace(/_/g, '-')}-pen`,
      sku: `CPN-PN-${Date.now().toString().slice(-5)}`,
      productType: 'stationery',
      price: 100,
      stockQuantity: 20,
      trackInventory: true,
      status: 'active',
      images: ['https://example.com/pen.jpg'],
      category: catPens._id
    });

    // Low stock item: stock = 1, price = 100 EGP
    prodLowStock = await Product.create({
      name: 'كراسة رسم محدودة',
      slug: `${TEST_ID.replace(/_/g, '-')}-low`,
      sku: `CPN-LW-${Date.now().toString().slice(-5)}`,
      productType: 'stationery',
      price: 100,
      stockQuantity: 1,
      trackInventory: true,
      status: 'active',
      images: ['https://example.com/low.jpg'],
      category: catPens._id
    });

    const storeSetting = await StoreSetting.findOne({ key: STORE_SETTING_SINGLETON_KEY });
    const cairoGov = storeSetting.shipping.governorateRates.find((g) => g.id === 'cairo' && g.isActive);

    const validShipping = {
      fullName: 'أحمد محمود علي',
      phone: '01012345678',
      governorateId: 'cairo',
      city: 'مدينة نصر',
      address: 'شارع عباس العقاد، عمارة 15، الدور الرابع'
    };

    const futureDate = new Date(Date.now() + 7 * 86400000).toISOString();
    const pastDate = new Date(Date.now() - 2 * 86400000).toISOString();
    const pastStart = new Date(Date.now() - 5 * 86400000).toISOString();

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
    // GROUP 1: ADMIN COUPON MANAGEMENT TESTS
    // =========================================================================
    console.log('--- 1. Admin Coupon Management Tests ---');

    let pctCoupon = null;
    let fixedCoupon = null;

    await testStep('1. Admin Coupons: Customer token rejected from /admin/coupons with 403', async () => {
      const { status } = await api('/admin/coupons', 'GET', customerAToken);
      assert.equal(status, 403);
    });

    await testStep('2. Admin Coupons: Create percentage coupon (20%, maxDiscount 50 EGP)', async () => {
      const code = `PCT20_${TEST_ID.slice(-5).toUpperCase()}`;
      const { status, json } = await api('/admin/coupons', 'POST', adminToken, {
        code,
        description: 'خصم 20% بحد أقصى 50 جنيه',
        discountType: 'percentage',
        discountValue: 20,
        maxDiscountAmount: 50,
        minOrderAmount: 150,
        usageLimit: 10,
        perUserLimit: 1,
        expiresAt: futureDate
      });
      assert.equal(status, 201);
      pctCoupon = json.data.coupon;
      createdCouponIds.push(pctCoupon._id);
      assert.equal(pctCoupon.code, code);
      assert.equal(pctCoupon.discountType, 'percentage');
      assert.equal(pctCoupon.maxDiscountAmount, 50);
    });

    await testStep('3. Admin Coupons: Create fixed discount coupon (50 EGP)', async () => {
      const code = `FIX50_${TEST_ID.slice(-5).toUpperCase()}`;
      const { status, json } = await api('/admin/coupons', 'POST', adminToken, {
        code,
        discountType: 'fixed',
        discountValue: 50,
        minOrderAmount: 0,
        perUserLimit: 2,
        expiresAt: futureDate
      });
      assert.equal(status, 201);
      fixedCoupon = json.data.coupon;
      createdCouponIds.push(fixedCoupon._id);
      assert.equal(fixedCoupon.discountType, 'fixed');
      assert.equal(fixedCoupon.discountValue, 50);
    });

    await testStep('4. Admin Coupons: Reject duplicate code with 409 Conflict', async () => {
      const { status } = await api('/admin/coupons', 'POST', adminToken, {
        code: pctCoupon.code.toLowerCase(),
        discountType: 'fixed',
        discountValue: 10,
        expiresAt: futureDate
      });
      assert.equal(status, 409);
    });

    await testStep('5. Admin Coupons: Reject invalid discount values (> 100%) and invalid date range', async () => {
      const resPct = await api('/admin/coupons', 'POST', adminToken, {
        code: `BADPCT_${TEST_ID.slice(-4).toUpperCase()}`,
        discountType: 'percentage',
        discountValue: 150,
        expiresAt: futureDate
      });
      assert.equal(resPct.status, 400);

      const resDate = await api('/admin/coupons', 'POST', adminToken, {
        code: `BADDT_${TEST_ID.slice(-4).toUpperCase()}`,
        discountType: 'fixed',
        discountValue: 20,
        startsAt: futureDate,
        expiresAt: pastDate
      });
      assert.equal(resDate.status, 400);
    });

    await testStep('6. Admin Coupons: Edit, deactivate, and reactivate coupon', async () => {
      const deactRes = await api(`/admin/coupons/${fixedCoupon._id}`, 'PATCH', adminToken, {
        isActive: false
      });
      assert.equal(deactRes.status, 200);
      assert.equal(deactRes.json.data.coupon.isActive, false);

      const reactRes = await api(`/admin/coupons/${fixedCoupon._id}`, 'PATCH', adminToken, {
        isActive: true
      });
      assert.equal(reactRes.status, 200);
      assert.equal(reactRes.json.data.coupon.isActive, true);
    });

    await testStep('7. Admin Coupons: List, search, and filter coupons', async () => {
      const listRes = await api(`/admin/coupons?search=${pctCoupon.code}&discountType=percentage&status=active`, 'GET', adminToken);
      assert.equal(listRes.status, 200);
      assert.equal(listRes.json.coupons.length, 1);
    });

    // =========================================================================
    // GROUP 2: CUSTOMER CART COUPON VALIDATIONS & RESTRICTIONS
    // =========================================================================
    console.log('\n--- 2. Customer Cart Coupon Validations & Restrictions ---');

    await testStep('8. Cart Coupon: Reject applying coupon to empty cart (400)', async () => {
      const { status } = await api('/cart/coupon', 'POST', customerAToken, { code: pctCoupon.code });
      assert.equal(status, 400);
    });

    await testStep('9. Cart Coupon: Reject non-existent, expired, inactive, and exhausted coupons', async () => {
      await api('/cart/items', 'POST', customerAToken, { productId: prodBook._id.toString(), quantity: 1 }); // 200 EGP

      const notFound = await api('/cart/coupon', 'POST', customerAToken, { code: 'NONEXISTENT999' });
      assert.equal(notFound.status, 404);

      const expiredCoupon = await Coupon.create({
        code: `EXP_${TEST_ID.slice(-5).toUpperCase()}`,
        discountType: 'fixed',
        discountValue: 20,
        startsAt: pastStart,
        expiresAt: pastDate,
        isActive: true
      });
      createdCouponIds.push(expiredCoupon._id);
      const expRes = await api('/cart/coupon', 'POST', customerAToken, { code: expiredCoupon.code });
      assert.equal(expRes.status, 400);

      const inactiveCoupon = await Coupon.create({
        code: `INA_${TEST_ID.slice(-5).toUpperCase()}`,
        discountType: 'fixed',
        discountValue: 20,
        expiresAt: futureDate,
        isActive: false
      });
      createdCouponIds.push(inactiveCoupon._id);
      const inaRes = await api('/cart/coupon', 'POST', customerAToken, { code: inactiveCoupon.code });
      assert.equal(inaRes.status, 400);

      const exhaustedCoupon = await Coupon.create({
        code: `EXH_${TEST_ID.slice(-5).toUpperCase()}`,
        discountType: 'fixed',
        discountValue: 20,
        usageLimit: 1,
        usedCount: 1,
        expiresAt: futureDate,
        isActive: true
      });
      createdCouponIds.push(exhaustedCoupon._id);
      const exhRes = await api('/cart/coupon', 'POST', customerAToken, { code: exhaustedCoupon.code });
      assert.equal(exhRes.status, 400);
    });

    await testStep('10. Cart Coupon: Enforce minimum order amount & auto-clear when cart drops below minimum', async () => {
      // Cart has 1 x prodBook = 200 EGP (>= minOrderAmount 150). Apply pctCoupon (20% of 200 = 40 EGP)
      const applyRes = await api('/cart/coupon', 'POST', customerAToken, {
        code: `  ${pctCoupon.code.toLowerCase()}  `
      });
      assert.equal(applyRes.status, 200);
      assert.equal(applyRes.json.data.cart.discountAmount, 40);
      assert.equal(applyRes.json.data.cart.totalAfterDiscount, 160);

      // Swap cart to 1 x prodPen (100 EGP < 150 minOrderAmount) -> coupon must auto-invalidate!
      await api('/cart/items', 'POST', customerAToken, { productId: prodPen._id.toString(), quantity: 1 });
      const remRes = await api(`/cart/items/${prodBook._id}`, 'DELETE', customerAToken);
      assert.equal(remRes.status, 200);
      assert.equal(remRes.json.data.cart.subtotal, 100);
      assert.equal(remRes.json.data.cart.discountAmount, 0);
      assert.equal(remRes.json.data.cart.coupon, null);
    });

    await testStep('11. Cart Coupon: Product-specific & Category-specific restrictions + mixed items', async () => {
      // Category coupon strictly for catBooks (20% off books only)
      const booksOnlyCoupon = await Coupon.create({
        code: `BKS20_${TEST_ID.slice(-5).toUpperCase()}`,
        discountType: 'percentage',
        discountValue: 20,
        applicableCategories: [catBooks._id],
        expiresAt: futureDate,
        isActive: true
      });
      createdCouponIds.push(booksOnlyCoupon._id);

      // Cart currently only has prodPen (catPens) -> MUST reject!
      const rejRes = await api('/cart/coupon', 'POST', customerAToken, { code: booksOnlyCoupon.code });
      assert.equal(rejRes.status, 400);

      // Add 1 x prodBook (200 EGP). Mixed cart = 100 Pen + 200 Book = 300 EGP.
      // Only Book (200) is eligible -> 20% of 200 = 40 EGP discount!
      await api('/cart/items', 'POST', customerAToken, { productId: prodBook._id.toString(), quantity: 1 });
      const mixedRes = await api('/cart/coupon', 'POST', customerAToken, { code: booksOnlyCoupon.code });
      assert.equal(mixedRes.status, 200);
      assert.equal(mixedRes.json.data.cart.subtotal, 300);
      assert.equal(mixedRes.json.data.cart.discountAmount, 40);
      assert.equal(mixedRes.json.data.cart.totalAfterDiscount, 260);

      // Remove coupon
      const delCpnRes = await api('/cart/coupon', 'DELETE', customerAToken);
      assert.equal(delCpnRes.status, 200);
      assert.equal(delCpnRes.json.data.cart.coupon, null);
      assert.equal(delCpnRes.json.data.cart.discountAmount, 0);
    });

    // =========================================================================
    // GROUP 3: CHECKOUT INTEGRATION, CAPS, LIMITS & CONCURRENCY
    // =========================================================================
    console.log('\n--- 3. Checkout Integration, Caps, Limits & Concurrency ---');

    await testStep('12. Checkout: Percentage discount with maxDiscountAmount cap + shipping + snapshot', async () => {
      // Cart has 300 EGP. 20% of 300 = 60, but pctCoupon has maxDiscountAmount = 50 EGP!
      await api('/cart/coupon', 'POST', customerAToken, { code: pctCoupon.code });

      const { status, json } = await api('/orders/checkout', 'POST', customerAToken, {
        shippingAddress: validShipping,
        paymentMethod: 'instapay'
      });
      assert.equal(status, 201);
      const order = json.data.order;
      createdOrderIds.push(order.id);

      assert.equal(order.pricing.subtotal, 300);
      assert.equal(order.pricing.discountAmount, 50); // Capped at 50 EGP!
      assert.equal(order.pricing.shippingFee, cairoGov.fee);
      assert.equal(order.pricing.total, 300 - 50 + cairoGov.fee);
      assert.equal(order.coupon.code, pctCoupon.code);
      assert.equal(order.coupon.discountAmount, 50);

      const updatedCoupon = await Coupon.findById(pctCoupon._id);
      assert.equal(updatedCoupon.usedCount, 1);
    });

    await testStep('13. Checkout: Enforce perUserLimit (reject second use by same customer)', async () => {
      await api('/cart/items', 'POST', customerAToken, { productId: prodBook._id.toString(), quantity: 1 });
      const applyRes = await api('/cart/coupon', 'POST', customerAToken, { code: pctCoupon.code });
      assert.equal(applyRes.status, 400);

      // Even if passed directly to checkout
      const chkRes = await api('/orders/checkout', 'POST', customerAToken, {
        shippingAddress: validShipping,
        paymentMethod: 'instapay',
        couponCode: pctCoupon.code
      });
      assert.equal(chkRes.status, 400);
      await api('/cart', 'DELETE', customerAToken);
    });

    await testStep('14. Checkout: Coupon usage rolls back if checkout transaction fails', async () => {
      // Cart has 2 x prodLowStock (stock is only 1) + fixedCoupon (usedCount = 0)
      await api('/cart/items', 'POST', customerAToken, { productId: prodLowStock._id.toString(), quantity: 1 });
      await api('/cart/coupon', 'POST', customerAToken, { code: fixedCoupon.code });
      // Drop stock to 0 so checkout fails on inventory deduction AFTER/AROUND coupon check
      await Product.findByIdAndUpdate(prodLowStock._id, { stockQuantity: 0 });

      const failChk = await api('/orders/checkout', 'POST', customerAToken, {
        shippingAddress: validShipping,
        paymentMethod: 'instapay'
      });
      assert.equal(failChk.status, 400);

      // Coupon usedCount MUST still be 0!
      const cpnAfterFail = await Coupon.findById(fixedCoupon._id);
      assert.equal(cpnAfterFail.usedCount, 0);

      await Product.findByIdAndUpdate(prodLowStock._id, { stockQuantity: 1 });
      await api('/cart', 'DELETE', customerAToken);
    });

    await testStep('15. Checkout: Global usageLimit = 1 prevents concurrent overuse across 2 customers', async () => {
      const raceCoupon = await Coupon.create({
        code: `RACE_${TEST_ID.slice(-5).toUpperCase()}`,
        discountType: 'fixed',
        discountValue: 30,
        usageLimit: 1,
        perUserLimit: 1,
        expiresAt: futureDate,
        isActive: true
      });
      createdCouponIds.push(raceCoupon._id);

      await api('/cart/items', 'POST', customerAToken, { productId: prodBook._id.toString(), quantity: 1 });
      await api('/cart/items', 'POST', customerBToken, { productId: prodBook._id.toString(), quantity: 1 });

      const [resA, resB] = await Promise.all([
        api('/orders/checkout', 'POST', customerAToken, {
          shippingAddress: validShipping,
          paymentMethod: 'instapay',
          couponCode: raceCoupon.code
        }),
        api('/orders/checkout', 'POST', customerBToken, {
          shippingAddress: validShipping,
          paymentMethod: 'instapay',
          couponCode: raceCoupon.code
        })
      ]);

      const successes = [resA, resB].filter((r) => r.status === 201);
      const failures = [resA, resB].filter((r) => r.status === 400);
      assert.equal(successes.length, 1);
      assert.equal(failures.length, 1);
      createdOrderIds.push(successes[0].json.data.order.id);

      const finalRaceCpn = await Coupon.findById(raceCoupon._id);
      assert.equal(finalRaceCpn.usedCount, 1);
    });

    await testStep('16. Admin Coupons: Safe deactivation instead of deletion when coupon was used by orders', async () => {
      // pctCoupon was used in step 12 -> should safely deactivate
      const delUsed = await api(`/admin/coupons/${pctCoupon._id}`, 'DELETE', adminToken);
      assert.equal(delUsed.status, 200);
      assert.equal(delUsed.json.deactivated, true);
      assert.equal(delUsed.json.deleted, false);

      // fixedCoupon was never used -> should permanently delete
      const delUnused = await api(`/admin/coupons/${fixedCoupon._id}`, 'DELETE', adminToken);
      assert.equal(delUnused.status, 200);
      assert.equal(delUnused.json.deleted, true);
    });
  } finally {
    // -------------------------------------------------------------------------
    // CLEANUP: Remove only isolated test records
    // -------------------------------------------------------------------------
    console.log('\n--- Cleaning Up Isolated Test Data ---');
    const userIds = [adminUser?._id, customerA?._id, customerB?._id].filter(Boolean);
    const productIds = [prodBook?._id, prodPen?._id, prodLowStock?._id].filter(Boolean);
    const categoryIds = [catBooks?._id, catPens?._id].filter(Boolean);

    const delOrders = createdOrderIds.length ? await Order.deleteMany({ _id: { $in: createdOrderIds } }) : { deletedCount: 0 };
    const delCarts = userIds.length ? await Cart.deleteMany({ user: { $in: userIds } }) : { deletedCount: 0 };
    const delCoupons = createdCouponIds.length ? await Coupon.deleteMany({ _id: { $in: createdCouponIds } }) : { deletedCount: 0 };
    const delProds = productIds.length ? await Product.deleteMany({ _id: { $in: productIds } }) : { deletedCount: 0 };
    const delCats = categoryIds.length ? await Category.deleteMany({ _id: { $in: categoryIds } }) : { deletedCount: 0 };
    const delUsers = userIds.length ? await User.deleteMany({ _id: { $in: userIds } }) : { deletedCount: 0 };

    console.log(
      `Cleaned up ${delUsers.deletedCount} users, ${delOrders.deletedCount} orders, ${delCoupons.deletedCount} coupons, ${delCarts.deletedCount} carts, ${delProds.deletedCount} products, ${delCats.deletedCount} categories.`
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

runCouponsTestSuite().catch((err) => {
  console.error('Fatal error in Coupons & Promotions test suite:', err);
  process.exit(1);
});
