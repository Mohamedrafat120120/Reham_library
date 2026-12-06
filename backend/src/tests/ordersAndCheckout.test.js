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
import { StoreSetting, STORE_SETTING_SINGLETON_KEY } from '../modules/store-settings/storeSetting.model.js';

const TEST_ID = `test_ord_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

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

async function runOrdersAndCheckoutTestSuite() {
  console.log('==============================================================');
  console.log(' Phase 7 Verification: Orders & Checkout API Test Suite');
  console.log('==============================================================\n');

  await connectDB();

  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}/api/v1`;

  let customerA = null;
  let customerAToken = null;
  let customerB = null;
  let customerBToken = null;
  let adminUser = null;
  let adminToken = null;

  let testCategory = null;
  let productTracked = null;
  let productLowStock = null;
  let productService = null;
  const createdOrderIds = [];

  try {
    // -------------------------------------------------------------------------
    // SETUP: Users, Category, Products, Verify StoreSetting
    // -------------------------------------------------------------------------
    customerA = await User.create({
      fullName: 'عميل طلبات أ',
      email: `${TEST_ID}_custA@rehamtest.local`,
      phone: `010${Math.floor(10000000 + Math.random() * 90000000)}`,
      password: 'CustomerPassword#2026',
      role: 'customer',
      isActive: true
    });
    customerAToken = jwt.sign({ id: customerA._id.toString(), role: 'customer' }, env.jwt.secret, { expiresIn: '1h' });

    customerB = await User.create({
      fullName: 'عميل طلبات ب',
      email: `${TEST_ID}_custB@rehamtest.local`,
      phone: `011${Math.floor(10000000 + Math.random() * 90000000)}`,
      password: 'CustomerPassword#2026',
      role: 'customer',
      isActive: true
    });
    customerBToken = jwt.sign({ id: customerB._id.toString(), role: 'customer' }, env.jwt.secret, { expiresIn: '1h' });

    adminUser = await User.create({
      fullName: 'أدمن الطلبات',
      email: `${TEST_ID}_admin@rehamtest.local`,
      password: 'AdminPassword#2026',
      role: 'admin',
      isActive: true
    });
    adminToken = jwt.sign({ id: adminUser._id.toString(), role: 'admin' }, env.jwt.secret, { expiresIn: '1h' });

    testCategory = await Category.create({
      code: `${TEST_ID}_cat`,
      slug: `${TEST_ID.replace(/_/g, '-')}-cat`,
      name: 'تصنيف طلبات تجريبي',
      nameEn: 'Orders Test Category',
      isActive: true
    });

    // Product 1: Tracked stock = 10, price = 200, discountPrice = 150
    productTracked = await Product.create({
      name: 'موسوعة الخط العربي',
      slug: `${TEST_ID.replace(/_/g, '-')}-book1`,
      sku: `ORD-BK1-${Date.now().toString().slice(-5)}`,
      productType: 'book',
      price: 200,
      discountPrice: 150,
      stockQuantity: 10,
      trackInventory: true,
      status: 'active',
      images: ['https://example.com/book1.jpg'],
      category: testCategory._id
    });

    // Product 2: Tracked stock = 2, price = 100
    productLowStock = await Product.create({
      name: 'حقيبة أقلام فنية',
      slug: `${TEST_ID.replace(/_/g, '-')}-bag`,
      sku: `ORD-BG2-${Date.now().toString().slice(-5)}`,
      productType: 'stationery',
      price: 100,
      stockQuantity: 2,
      trackInventory: true,
      status: 'active',
      images: ['https://example.com/bag.jpg'],
      category: testCategory._id
    });

    // Product 3: Untracked service (stock = 0, trackInventory = false, price = 60)
    productService = await Product.create({
      name: 'تغليف حراري للكتب',
      slug: `${TEST_ID.replace(/_/g, '-')}-svc`,
      sku: `ORD-SV3-${Date.now().toString().slice(-5)}`,
      productType: 'service',
      price: 60,
      stockQuantity: 0,
      trackInventory: false,
      status: 'active',
      images: ['https://example.com/svc.jpg'],
      category: testCategory._id
    });

    const storeSetting = await StoreSetting.findOne({ key: STORE_SETTING_SINGLETON_KEY });
    assert.ok(storeSetting, 'StoreSetting default document must exist');
    const cairoGov = storeSetting.shipping.governorateRates.find((g) => g.id === 'cairo' && g.isActive);
    assert.ok(cairoGov, 'Cairo governorate must be configured in StoreSetting');
    const freeThreshold = storeSetting.shipping.freeShippingThreshold;

    const validShipping = {
      fullName: 'أحمد محمود حسن',
      phone: '01012345678',
      whatsapp: '01012345678',
      email: 'ahmed@example.com',
      governorateId: 'cairo',
      city: 'مدينة نصر',
      address: 'شارع عباس العقاد، عمارة 15، الدور الرابع'
    };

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
    // GROUP 1: CHECKOUT VALIDATIONS & PRICING
    // =========================================================================
    console.log('--- 1. Checkout Validations & Pricing Tests ---');

    await testStep('1. Checkout: Reject empty cart with 400 Bad Request', async () => {
      const { status } = await api('/orders/checkout', 'POST', customerAToken, {
        shippingAddress: validShipping,
        paymentMethod: 'instapay'
      });
      assert.equal(status, 400);
    });

    await testStep('2. Checkout: Reject missing shipping info with 400 Bad Request', async () => {
      const { status } = await api('/orders/checkout', 'POST', customerAToken, {
        shippingAddress: { fullName: 'أحمد' },
        paymentMethod: 'instapay'
      });
      assert.equal(status, 400);
    });

    await testStep('3. Checkout: Reject invalid governorate with 400 Bad Request', async () => {
      await api('/cart/items', 'POST', customerAToken, {
        productId: productTracked._id.toString(),
        quantity: 1
      });
      const { status } = await api('/orders/checkout', 'POST', customerAToken, {
        shippingAddress: { ...validShipping, governorateId: 'atlantis_gov' },
        paymentMethod: 'instapay'
      });
      assert.equal(status, 400);
    });

    await testStep('4. Checkout: Reject invalid payment method with 400 Bad Request', async () => {
      const { status } = await api('/orders/checkout', 'POST', customerAToken, {
        shippingAddress: validShipping,
        paymentMethod: 'bitcoin_crypto'
      });
      assert.equal(status, 400);
    });

    await testStep('5. Checkout: Reject Cash on Delivery when StoreSetting.cashOnDeliveryEnabled is false', async () => {
      assert.equal(storeSetting.cashOnDeliveryEnabled, false);
      const { status } = await api('/orders/checkout', 'POST', customerAToken, {
        shippingAddress: validShipping,
        paymentMethod: 'cash_on_delivery'
      });
      assert.equal(status, 400);
    });

    // =========================================================================
    // GROUP 2: INVENTORY TRANSACTION SAFETY & ROLLBACK
    // =========================================================================
    console.log('\n--- 2. Inventory Transaction Safety & Rollback Tests ---');

    await testStep('6. Inventory: Rollback on partial checkout failure (item 1 stock & cart preserved)', async () => {
      // Cart currently has 1 x productTracked (stock 10). Add 2 x productLowStock (stock 2).
      await api('/cart/items', 'POST', customerAToken, {
        productId: productLowStock._id.toString(),
        quantity: 2
      });
      // Reduce productLowStock stock in DB to 1 so checkout fails on item 2
      await Product.findByIdAndUpdate(productLowStock._id, { stockQuantity: 1 });

      const { status } = await api('/orders/checkout', 'POST', customerAToken, {
        shippingAddress: validShipping,
        paymentMethod: 'instapay'
      });
      assert.equal(status, 400);

      // Verify productTracked stock is STILL 10 (no partial deduction!)
      const p1 = await Product.findById(productTracked._id);
      assert.equal(p1.stockQuantity, 10);

      // Verify cart was NOT cleared on failed transaction!
      const cartRes = await api('/cart', 'GET', customerAToken);
      assert.equal(cartRes.json.data.cart.items.length, 2);

      // Clean up low stock item from cart & restore stock to 2
      await api(`/cart/items/${productLowStock._id}`, 'DELETE', customerAToken);
      await Product.findByIdAndUpdate(productLowStock._id, { stockQuantity: 2 });
    });

    await testStep('7. Checkout: Reject inactive product in cart with 400 Bad Request', async () => {
      await Product.findByIdAndUpdate(productTracked._id, { status: 'archived' });
      const { status } = await api('/orders/checkout', 'POST', customerAToken, {
        shippingAddress: validShipping,
        paymentMethod: 'instapay'
      });
      assert.equal(status, 400);
      await Product.findByIdAndUpdate(productTracked._id, { status: 'active' });
    });

    // =========================================================================
    // GROUP 3: SUCCESSFUL CHECKOUT, PRICING, SHIPPING & CONCURRENCY
    // =========================================================================
    console.log('\n--- 3. Successful Checkout, Pricing, Shipping & Concurrency Tests ---');

    let firstOrder = null;
    await testStep('8. Checkout: Successful order with server pricing, shipping fee, stock deduction & cart clear', async () => {
      // Cart has 1 x productTracked (150 EGP) + add 1 x productService (60 EGP) => subtotal = 210 EGP (< freeThreshold 500)
      await api('/cart/items', 'POST', customerAToken, {
        productId: productService._id.toString(),
        quantity: 1
      });

      // Send tampered price/shipping in body to prove backend ignores them
      const { status, json } = await api('/orders/checkout', 'POST', customerAToken, {
        shippingAddress: validShipping,
        paymentMethod: 'instapay',
        referenceNumber: 'INSTA-998877',
        subtotal: 1,
        shippingFee: 0,
        total: 1
      });
      assert.equal(status, 201);
      firstOrder = json.data.order;
      createdOrderIds.push(firstOrder.id);

      assert.equal(firstOrder.pricing.subtotal, 210);
      assert.equal(firstOrder.pricing.shippingFee, cairoGov.fee);
      assert.equal(firstOrder.pricing.total, 210 + cairoGov.fee);
      assert.equal(firstOrder.pricing.currency, 'EGP');
      assert.equal(firstOrder.payment.method, 'instapay');
      assert.equal(firstOrder.payment.status, 'pending_verification');
      assert.equal(firstOrder.status, 'pending');
      assert.equal(firstOrder.inventoryDeducted, true);

      // Tracked product stock deducted (10 -> 9), untracked service stayed 0
      const p1 = await Product.findById(productTracked._id);
      const p3 = await Product.findById(productService._id);
      assert.equal(p1.stockQuantity, 9);
      assert.equal(p3.stockQuantity, 0);

      // Cart cleared after checkout
      const cartRes = await api('/cart', 'GET', customerAToken);
      assert.equal(cartRes.json.data.cart.items.length, 0);
    });

    await testStep('9. Checkout: Free shipping threshold applied when subtotal >= freeShippingThreshold', async () => {
      // 4 x productTracked = 4 * 150 = 600 EGP (>= 500) -> shippingFee = 0
      assert.ok(4 * 150 >= freeThreshold);
      await api('/cart/items', 'POST', customerAToken, {
        productId: productTracked._id.toString(),
        quantity: 4
      });

      const { status, json } = await api('/orders/checkout', 'POST', customerAToken, {
        shippingAddress: validShipping,
        paymentMethod: 'instapay'
      });
      assert.equal(status, 201);
      const freeOrder = json.data.order;
      createdOrderIds.push(freeOrder.id);

      assert.equal(freeOrder.pricing.subtotal, 600);
      assert.equal(freeOrder.pricing.shippingFee, 0);
      assert.equal(freeOrder.pricing.total, 600);

      // Stock went from 9 -> 5
      const p1 = await Product.findById(productTracked._id);
      assert.equal(p1.stockQuantity, 5);
    });

    await testStep('10. Inventory: Concurrent duplicate checkout prevention (only 1 order succeeds)', async () => {
      await api('/cart/items', 'POST', customerBToken, {
        productId: productLowStock._id.toString(),
        quantity: 1
      });

      // Fire 2 concurrent checkouts for Customer B
      const [res1, res2] = await Promise.all([
        api('/orders/checkout', 'POST', customerBToken, {
          shippingAddress: validShipping,
          paymentMethod: 'instapay'
        }),
        api('/orders/checkout', 'POST', customerBToken, {
          shippingAddress: validShipping,
          paymentMethod: 'instapay'
        })
      ]);

      const successes = [res1, res2].filter((r) => r.status === 201);
      const failures = [res1, res2].filter((r) => r.status === 400);
      assert.equal(successes.length, 1);
      assert.equal(failures.length, 1);
      createdOrderIds.push(successes[0].json.data.order.id);

      // productLowStock deducted strictly once (2 -> 1)
      const p2 = await Product.findById(productLowStock._id);
      assert.equal(p2.stockQuantity, 1);
    });

    // =========================================================================
    // GROUP 4: CUSTOMER ORDER APIS & CANCELLATION
    // =========================================================================
    console.log('\n--- 4. Customer Orders & Cancellation Tests ---');

    await testStep('11. Customer Orders: List own orders with pagination & status filter', async () => {
      const { status, json } = await api('/orders/my-orders?page=1&limit=10&status=pending', 'GET', customerAToken);
      assert.equal(status, 200);
      assert.equal(json.orders.length, 2);
      assert.equal(json.pagination.total, 2);
    });

    await testStep('12. Customer Orders: View own order details & reject cross-customer access (403)', async () => {
      const ownRes = await api(`/orders/${firstOrder.id}`, 'GET', customerAToken);
      assert.equal(ownRes.status, 200);
      assert.equal(ownRes.json.data.order.orderNumber, firstOrder.orderNumber);

      const otherRes = await api(`/orders/${firstOrder.id}`, 'GET', customerBToken);
      assert.equal(otherRes.status, 403);
    });

    await testStep('13. Customer Orders: Cancel eligible order restores stock once & prevents duplicate restoration', async () => {
      // Cancel firstOrder (1 x productTracked, stock currently 5 -> should become 6)
      const cancelRes = await api(`/orders/${firstOrder.id}/cancel`, 'PATCH', customerAToken, {
        reason: 'تغيير الرأي'
      });
      assert.equal(cancelRes.status, 200);
      assert.equal(cancelRes.json.data.order.status, 'cancelled');
      assert.equal(cancelRes.json.data.order.inventoryRestored, true);
      assert.ok(cancelRes.json.data.order.inventoryRestoredAt);

      const p1After = await Product.findById(productTracked._id);
      assert.equal(p1After.stockQuantity, 6);

      // Repeated cancellation must be rejected with 400 & stock stays 6
      const repeatRes = await api(`/orders/${firstOrder.id}/cancel`, 'PATCH', customerAToken);
      assert.equal(repeatRes.status, 400);
      const p1Repeat = await Product.findById(productTracked._id);
      assert.equal(p1Repeat.stockQuantity, 6);
    });

    // =========================================================================
    // GROUP 5: ADMIN ORDER MANAGEMENT & LIFECYCLE
    // =========================================================================
    console.log('\n--- 5. Admin Order Management & Lifecycle Tests ---');

    await testStep('14. Admin Orders: Customer token rejected from /admin/orders with 403 Forbidden', async () => {
      const { status } = await api('/admin/orders', 'GET', customerAToken);
      assert.equal(status, 403);
    });

    const secondOrderId = createdOrderIds[1]; // Customer A's free-shipping order

    await testStep('15. Admin Orders: List, search, and filter orders', async () => {
      const listRes = await api('/admin/orders?status=pending&paymentMethod=instapay', 'GET', adminToken);
      assert.equal(listRes.status, 200);
      assert.ok(listRes.json.orders.length >= 2);

      const searchRes = await api(`/admin/orders?search=${firstOrder.orderNumber}`, 'GET', adminToken);
      assert.equal(searchRes.status, 200);
      assert.equal(searchRes.json.orders.length, 1);
      assert.equal(searchRes.json.orders[0].orderNumber, firstOrder.orderNumber);
    });

    await testStep('16. Admin Orders: Verify InstaPay payment records verifiedBy & verifiedAt', async () => {
      const { status, json } = await api(`/admin/orders/${secondOrderId}/payment-status`, 'PATCH', adminToken, {
        status: 'paid',
        referenceNumber: 'VERIFIED-IP-001',
        note: 'تم التحقق من التحويل البنكي'
      });
      assert.equal(status, 200);
      assert.equal(json.data.order.payment.status, 'paid');
      assert.equal(String(json.data.order.payment.verifiedBy), adminUser._id.toString());
      assert.ok(json.data.order.payment.verifiedAt);
    });

    await testStep('17. Admin Orders: Valid status lifecycle transitions & admin history recording', async () => {
      const s1 = await api(`/admin/orders/${secondOrderId}/status`, 'PATCH', adminToken, {
        status: 'confirmed',
        note: 'تم تأكيد الطلب'
      });
      assert.equal(s1.status, 200);
      assert.equal(s1.json.data.order.status, 'confirmed');

      const s2 = await api(`/admin/orders/${secondOrderId}/status`, 'PATCH', adminToken, {
        status: 'processing'
      });
      assert.equal(s2.status, 200);

      const s3 = await api(`/admin/orders/${secondOrderId}/status`, 'PATCH', adminToken, {
        status: 'shipped'
      });
      assert.equal(s3.status, 200);

      // Customer CANNOT cancel once shipped!
      const custCancelShipped = await api(`/orders/${secondOrderId}/cancel`, 'PATCH', customerAToken);
      assert.equal(custCancelShipped.status, 400);

      const s4 = await api(`/admin/orders/${secondOrderId}/status`, 'PATCH', adminToken, {
        status: 'delivered'
      });
      assert.equal(s4.status, 200);
      assert.equal(s4.json.data.order.status, 'delivered');
      assert.ok(s4.json.data.order.deliveredAt);
      assert.equal(s4.json.data.order.statusHistory.length, 5);
    });

    await testStep('18. Admin Orders: Reject invalid status transitions (delivered -> cancelled returns 400)', async () => {
      const { status } = await api(`/admin/orders/${secondOrderId}/status`, 'PATCH', adminToken, {
        status: 'cancelled'
      });
      assert.equal(status, 400);
    });
  } finally {
    // -------------------------------------------------------------------------
    // CLEANUP: Remove only isolated test records
    // -------------------------------------------------------------------------
    console.log('\n--- Cleaning Up Isolated Test Data ---');
    const userIds = [customerA?._id, customerB?._id, adminUser?._id].filter(Boolean);
    const productIds = [productTracked?._id, productLowStock?._id, productService?._id].filter(Boolean);

    const delOrders = createdOrderIds.length ? await Order.deleteMany({ _id: { $in: createdOrderIds } }) : { deletedCount: 0 };
    const delCarts = userIds.length ? await Cart.deleteMany({ user: { $in: userIds } }) : { deletedCount: 0 };
    const delProds = productIds.length ? await Product.deleteMany({ _id: { $in: productIds } }) : { deletedCount: 0 };
    const delCat = testCategory?._id ? await Category.deleteOne({ _id: testCategory._id }) : { deletedCount: 0 };
    const delUsers = userIds.length ? await User.deleteMany({ _id: { $in: userIds } }) : { deletedCount: 0 };

    console.log(
      `Cleaned up ${delUsers.deletedCount} users, ${delOrders.deletedCount} orders, ${delCarts.deletedCount} carts, ${delProds.deletedCount} products, and ${delCat.deletedCount} category.`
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

runOrdersAndCheckoutTestSuite().catch((err) => {
  console.error('Fatal error in Orders & Checkout test suite:', err);
  process.exit(1);
});
