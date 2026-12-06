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
import { Review } from '../modules/reviews/review.model.js';
import { StoreSetting, STORE_SETTING_SINGLETON_KEY } from '../modules/store-settings/storeSetting.model.js';

const TEST_ID = `e2e_audit_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

const results = { passed: 0, failed: 0 };
async function testStep(name, fn) {
  try {
    await fn();
    results.passed += 1;
    console.log(`✅ PASS: ${name}`);
  } catch (err) {
    results.failed += 1;
    console.error(`❌ FAIL: ${name} -> ${err.message}`);
  }
}

async function runE2EAudit() {
  console.log('==============================================================');
  console.log(' Phase 12: Cross-Application Data Integrity & E2E Audit');
  console.log('==============================================================\n');

  await connectDB();
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}/api/v1`;

  const originalSettings = await StoreSetting.findOne({ key: STORE_SETTING_SINGLETON_KEY }).lean();

  let superAdmin = null;
  let superAdminToken = null;
  let customer = null;
  let customerToken = null;
  let category = null;
  let product = null;
  let coupon = null;
  const orderIds = [];

  try {
    superAdmin = await User.create({
      fullName: 'Super Admin E2E',
      email: `${TEST_ID}_sa@rehamtest.local`,
      password: 'SuperAdminPassword#2026',
      role: 'super_admin',
      isActive: true
    });
    superAdminToken = jwt.sign({ id: superAdmin._id.toString(), role: 'super_admin' }, env.jwt.secret, { expiresIn: '1h' });

    customer = await User.create({
      fullName: 'Customer E2E',
      email: `${TEST_ID}_cust@rehamtest.local`,
      phone: `010${Math.floor(10000000 + Math.random() * 90000000)}`,
      password: 'CustomerPassword#2026',
      role: 'customer',
      isActive: true
    });
    customerToken = jwt.sign({ id: customer._id.toString(), role: 'customer' }, env.jwt.secret, { expiresIn: '1h' });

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

    // Scenario 1: Admin adds category & product -> Storefront sees it immediately
    await testStep('1. Cross-App: Admin adds product & it appears in Storefront catalog', async () => {
      const catRes = await api('/admin/categories', 'POST', superAdminToken, {
        name: 'قسم تدقيق E2E',
        nameEn: 'E2E Audit Category',
        slug: `${TEST_ID.replace(/_/g, '-')}-cat`
      });
      assert.equal(catRes.status, 201);
      category = catRes.json.data.category;

      const prodRes = await api('/admin/products', 'POST', superAdminToken, {
        name: 'منتج تدقيق E2E',
        price: 300,
        discountPrice: 240,
        stockQuantity: 10,
        category: category.id,
        productType: 'stationery',
        images: ['https://example.com/e2e.jpg'],
        status: 'active'
      });
      assert.equal(prodRes.status, 201);
      product = prodRes.json.data.product;

      const storeRes = await api(`/products/${product.id}`, 'GET');
      assert.equal(storeRes.status, 200);
      assert.equal(storeRes.json.data.product.price, 240);
      assert.equal(storeRes.json.data.product.oldPrice, 300);
    });

    // Scenario 2: Admin updates price -> Storefront shows updated selling price
    await testStep('2. Cross-App: Admin updates price & Storefront displays updated selling price', async () => {
      const patchRes = await api(`/admin/products/${product.id}`, 'PATCH', superAdminToken, {
        discountPrice: 210
      });
      assert.equal(patchRes.status, 200);

      const storeRes = await api(`/products/${product.id}`, 'GET');
      assert.equal(storeRes.json.data.product.price, 210);
    });

    // Scenario 3 & 4: Customer places order -> appears in Admin; Customer cancels -> stock restored
    await testStep('3. Cross-App: Customer places order -> appears in Admin & cancellation restores stock', async () => {
      await api('/cart/items', 'POST', customerToken, { productId: product.id, quantity: 2 });
      const chkRes = await api('/orders/checkout', 'POST', customerToken, {
        shippingAddress: {
          fullName: 'أحمد تدقيق',
          phone: '01012345678',
          governorateId: 'cairo',
          city: 'مدينة نصر',
          address: 'شارع النصر، عمارة 10'
        },
        paymentMethod: 'instapay'
      });
      assert.equal(chkRes.status, 201);
      const order = chkRes.json.data.order;
      orderIds.push(order.id);

      // Appears in Admin Orders
      const admOrd = await api(`/admin/orders/${order.id}`, 'GET', superAdminToken);
      assert.equal(admOrd.status, 200);
      assert.equal(admOrd.json.data.order.orderNumber, order.orderNumber);

      // Stock dropped 10 -> 8
      let p = await Product.findById(product.id);
      assert.equal(p.stockQuantity, 8);

      // Customer cancels -> stock restored 8 -> 10
      const cancelRes = await api(`/orders/${order.id}/cancel`, 'PATCH', customerToken);
      assert.equal(cancelRes.status, 200);
      p = await Product.findById(product.id);
      assert.equal(p.stockQuantity, 10);
    });

    // Scenario 5 & 6: Admin changes shipping & COD -> Store settings & Checkout respect changes
    await testStep('4. Cross-App: Admin updates shipping & disables COD; Storefront & Checkout respect it', async () => {
      await api('/admin/settings', 'PATCH', superAdminToken, {
        cashOnDeliveryEnabled: false,
        shipping: { governorateRates: [{ id: 'cairo', fee: 49 }] }
      });

      const pubSet = await api('/store/settings', 'GET');
      assert.equal(pubSet.json.data.settings.cashOnDeliveryEnabled, false);
      const cairo = pubSet.json.data.settings.shipping.governorateRates.find((g) => g.id === 'cairo');
      assert.equal(cairo.fee, 49);

      await api('/cart/items', 'POST', customerToken, { productId: product.id, quantity: 1 });
      const codReject = await api('/orders/checkout', 'POST', customerToken, {
        shippingAddress: {
          fullName: 'أحمد تدقيق',
          phone: '01012345678',
          governorateId: 'cairo',
          city: 'مدينة نصر',
          address: 'شارع النصر، عمارة 10'
        },
        paymentMethod: 'cash_on_delivery'
      });
      assert.equal(codReject.status, 400);
    });

    // Scenario 7: Admin creates/deactivates coupon -> Store validates it correctly
    await testStep('5. Cross-App: Admin creates & deactivates coupon; Store validates accordingly', async () => {
      const cRes = await api('/admin/coupons', 'POST', superAdminToken, {
        code: `E2E_${TEST_ID.slice(-5).toUpperCase()}`,
        discountType: 'fixed',
        discountValue: 30,
        expiresAt: new Date(Date.now() + 86400000).toISOString()
      });
      assert.equal(cRes.status, 201);
      coupon = cRes.json.data.coupon;

      const applyOk = await api('/cart/coupon', 'POST', customerToken, { code: coupon.code });
      assert.equal(applyOk.status, 200);
      assert.equal(applyOk.json.data.cart.discountAmount, 30);

      await api(`/admin/coupons/${coupon._id}`, 'PATCH', superAdminToken, { isActive: false });
      const applyFail = await api('/cart/coupon', 'POST', customerToken, { code: coupon.code });
      assert.equal(applyFail.status, 400);
      await api('/cart', 'DELETE', customerToken);
    });

    // Scenario 8: Admin moderates review -> Store displays only approved reviews
    await testStep('6. Cross-App: Admin hides review & Store displays only approved reviews', async () => {
      const revRes = await api(`/products/${product.id}/reviews`, 'POST', customerToken, {
        rating: 5,
        comment: 'منتج رائع جداً'
      });
      assert.equal(revRes.status, 201);
      const revId = revRes.json.data.review.id;

      await api(`/admin/reviews/${revId}/status`, 'PATCH', superAdminToken, { status: 'hidden' });
      const pubRevs = await api(`/products/${product.id}/reviews`, 'GET');
      assert.equal(pubRevs.json.reviews.length, 0);
      assert.equal(pubRevs.json.summary.reviewsCount, 0);
    });

    // Scenario 9: Admin Customers endpoint (/api/v1/admin/customers)
    await testStep('7. Admin Customers: /admin/customers returns paginated customers without secrets', async () => {
      const custRes = await api(`/admin/customers?search=${customer.email}`, 'GET', superAdminToken);
      assert.equal(custRes.status, 200);
      assert.equal(custRes.json.customers.length, 1);
      assert.equal(custRes.json.customers[0].password, undefined);
      assert.equal(custRes.json.customers[0].email, customer.email);

      // Customer role rejected (403)
      const forbidden = await api('/admin/customers', 'GET', customerToken);
      assert.equal(forbidden.status, 403);
    });
  } finally {
    if (originalSettings) {
      const { _id, __v, createdAt, updatedAt, ...restoreFields } = originalSettings;
      await StoreSetting.replaceOne({ key: STORE_SETTING_SINGLETON_KEY }, restoreFields);
    }
    const userIds = [superAdmin?._id, customer?._id].filter(Boolean);
    if (product?.id) await Review.deleteMany({ product: product.id });
    if (orderIds.length) await Order.deleteMany({ _id: { $in: orderIds } });
    if (userIds.length) await Cart.deleteMany({ user: { $in: userIds } });
    if (coupon?._id) await Coupon.deleteOne({ _id: coupon._id });
    if (product?.id) await Product.deleteOne({ _id: product.id });
    if (category?._id) await Category.deleteOne({ _id: category._id });
    await Category.deleteMany({ slug: `${TEST_ID.replace(/_/g, '-')}-cat` });
    if (userIds.length) await User.deleteMany({ _id: { $in: userIds } });

    await new Promise((resolve) => server.close(resolve));
    await closeDB();
  }

  console.log(`\nE2E Audit Summary: ${results.passed} PASSED | ${results.failed} FAILED`);
  if (results.failed > 0) process.exit(1);
}

runE2EAudit().catch((err) => {
  console.error('Fatal E2E Audit error:', err);
  process.exit(1);
});
