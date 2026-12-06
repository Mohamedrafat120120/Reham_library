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
import { Wishlist } from '../modules/wishlists/wishlist.model.js';

const TEST_ID = `test_cw_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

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

async function runCartAndWishlistTestSuite() {
  console.log('==============================================================');
  console.log(' Phase 6 Verification: Shopping Cart & Wishlist API Test Suite');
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
  let trackedProduct = null;
  let serviceProduct = null;
  let inactiveProduct = null;

  try {
    // -------------------------------------------------------------------------
    // SETUP: Isolated Test Users, Category & Products
    // -------------------------------------------------------------------------
    customerA = await User.create({
      fullName: 'عميل سلة أ',
      email: `${TEST_ID}_custA@rehamtest.local`,
      phone: `010${Math.floor(10000000 + Math.random() * 90000000)}`,
      password: 'CustomerPassword#2026',
      role: 'customer',
      isActive: true
    });
    customerAToken = jwt.sign({ id: customerA._id.toString(), role: 'customer' }, env.jwt.secret, { expiresIn: '1h' });

    customerB = await User.create({
      fullName: 'عميل سلة ب',
      email: `${TEST_ID}_custB@rehamtest.local`,
      phone: `011${Math.floor(10000000 + Math.random() * 90000000)}`,
      password: 'CustomerPassword#2026',
      role: 'customer',
      isActive: true
    });
    customerBToken = jwt.sign({ id: customerB._id.toString(), role: 'customer' }, env.jwt.secret, { expiresIn: '1h' });

    adminUser = await User.create({
      fullName: 'أدمن اختبار',
      email: `${TEST_ID}_admin@rehamtest.local`,
      password: 'AdminPassword#2026',
      role: 'admin',
      isActive: true
    });
    adminToken = jwt.sign({ id: adminUser._id.toString(), role: 'admin' }, env.jwt.secret, { expiresIn: '1h' });

    testCategory = await Category.create({
      code: `${TEST_ID}_cat`,
      slug: `${TEST_ID.replace(/_/g, '-')}-cat`,
      name: 'تصنيف سلة تجريبي',
      nameEn: 'Cart Test Category',
      isActive: true
    });

    // Product 1: Tracked inventory (stock = 5, price = 200, discountPrice = 150)
    trackedProduct = await Product.create({
      name: 'دفتر ملاحظات فاخر',
      nameEn: 'Luxury Notebook',
      slug: `${TEST_ID.replace(/_/g, '-')}-notebook`,
      sku: `CW-NB-${Date.now().toString().slice(-5)}`,
      productType: 'stationery',
      price: 200,
      discountPrice: 150,
      stockQuantity: 5,
      trackInventory: true,
      status: 'active',
      images: ['https://example.com/notebook.jpg'],
      category: testCategory._id
    });

    // Product 2: Untracked inventory (service / printing, stock = 0, trackInventory = false, price = 50)
    serviceProduct = await Product.create({
      name: 'خدمة طباعة وتغليف',
      nameEn: 'Printing & Binding Service',
      slug: `${TEST_ID.replace(/_/g, '-')}-printing`,
      sku: `CW-PR-${Date.now().toString().slice(-5)}`,
      productType: 'service',
      price: 50,
      discountPrice: null,
      stockQuantity: 0,
      trackInventory: false,
      status: 'active',
      images: ['https://example.com/printing.jpg'],
      category: testCategory._id
    });

    // Product 3: Inactive draft product
    inactiveProduct = await Product.create({
      name: 'منتج غير مفعل',
      nameEn: 'Inactive Draft Product',
      slug: `${TEST_ID.replace(/_/g, '-')}-inactive`,
      sku: `CW-IN-${Date.now().toString().slice(-5)}`,
      productType: 'stationery',
      price: 100,
      stockQuantity: 10,
      trackInventory: true,
      status: 'draft',
      images: ['https://example.com/inactive.jpg'],
      category: testCategory._id
    });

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
    // GROUP 1: SHOPPING CART TESTS
    // =========================================================================
    console.log('--- 1. Shopping Cart Tests ---');

    await testStep('1. Cart: Guest request is rejected with 401 Unauthorized', async () => {
      const { status } = await api('/cart', 'GET');
      assert.equal(status, 401);
    });

    await testStep('2. Cart: Admin token is rejected from customer cart with 403 Forbidden', async () => {
      const { status } = await api('/cart', 'GET', adminToken);
      assert.equal(status, 403);
    });

    await testStep('3. Cart: Create/retrieve empty cart for authenticated customer', async () => {
      const { status, json } = await api('/cart', 'GET', customerAToken);
      assert.equal(status, 200);
      assert.equal(json.data.cart.items.length, 0);
      assert.equal(json.data.cart.subtotal, 0);
      assert.equal(json.data.cart.totalItems, 0);
      assert.equal(json.data.cart.currency, 'EGP');
    });

    await testStep('4. Cart: Add discounted product calculates server-side selling price (150 EGP)', async () => {
      const { status, json } = await api('/cart/items', 'POST', customerAToken, {
        productId: trackedProduct._id.toString(),
        quantity: 2
      });
      assert.equal(status, 200);
      const cart = json.data.cart;
      assert.equal(cart.items.length, 1);
      assert.equal(cart.items[0].quantity, 2);
      assert.equal(cart.items[0].unitPrice, 150);
      assert.equal(cart.items[0].oldPrice, 200);
      assert.equal(cart.items[0].itemSubtotal, 300);
      assert.equal(cart.totalItems, 2);
      assert.equal(cart.subtotal, 300);
    });

    await testStep('5. Cart: Adding same product again increments quantity without duplicate entry', async () => {
      const { status, json } = await api('/cart/items', 'POST', customerAToken, {
        productId: trackedProduct._id.toString(),
        quantity: 1
      });
      assert.equal(status, 200);
      const cart = json.data.cart;
      assert.equal(cart.items.length, 1);
      assert.equal(cart.items[0].quantity, 3);
      assert.equal(cart.items[0].itemSubtotal, 450);
      assert.equal(cart.subtotal, 450);
    });

    await testStep('6. Cart: Increase quantity via PATCH /cart/items/:productId', async () => {
      const { status, json } = await api(`/cart/items/${trackedProduct._id}`, 'PATCH', customerAToken, {
        quantity: 4
      });
      assert.equal(status, 200);
      assert.equal(json.data.cart.items[0].quantity, 4);
      assert.equal(json.data.cart.subtotal, 600);
    });

    await testStep('7. Cart: Decrease quantity via PATCH /cart/items/:productId', async () => {
      const { status, json } = await api(`/cart/items/${trackedProduct._id}`, 'PATCH', customerAToken, {
        quantity: 2
      });
      assert.equal(status, 200);
      assert.equal(json.data.cart.items[0].quantity, 2);
      assert.equal(json.data.cart.subtotal, 300);
    });

    await testStep('8. Cart: Reject zero and negative quantities with 400 Bad Request', async () => {
      const resZero = await api(`/cart/items/${trackedProduct._id}`, 'PATCH', customerAToken, { quantity: 0 });
      assert.equal(resZero.status, 400);

      const resNeg = await api(`/cart/items/${trackedProduct._id}`, 'PATCH', customerAToken, { quantity: -3 });
      assert.equal(resNeg.status, 400);

      const resPostZero = await api('/cart/items', 'POST', customerAToken, {
        productId: trackedProduct._id.toString(),
        quantity: 0
      });
      assert.equal(resPostZero.status, 400);
    });

    await testStep('9. Cart: Reject invalid product IDs with 400 Bad Request', async () => {
      const { status } = await api('/cart/items', 'POST', customerAToken, {
        productId: 'not-a-valid-object-id',
        quantity: 1
      });
      assert.equal(status, 400);
    });

    await testStep('10. Cart: Reject inactive product with 400 Bad Request', async () => {
      const { status } = await api('/cart/items', 'POST', customerAToken, {
        productId: inactiveProduct._id.toString(),
        quantity: 1
      });
      assert.equal(status, 400);
    });

    await testStep('11. Cart: Reject quantity exceeding available stock (stock = 5)', async () => {
      const { status } = await api(`/cart/items/${trackedProduct._id}`, 'PATCH', customerAToken, {
        quantity: 10
      });
      assert.equal(status, 400);
    });

    await testStep('12. Cart: Allow untracked service product even with stockQuantity = 0', async () => {
      const { status, json } = await api('/cart/items', 'POST', customerAToken, {
        productId: serviceProduct._id.toString(),
        quantity: 15
      });
      assert.equal(status, 200);
      const cart = json.data.cart;
      assert.equal(cart.items.length, 2);
      // 2 * 150 + 15 * 50 = 300 + 750 = 1050
      assert.equal(cart.subtotal, 1050);
      assert.equal(cart.totalItems, 17);
    });

    await testStep('13. Cart: Customer ownership isolation (Customer B has separate empty cart)', async () => {
      const resB = await api('/cart', 'GET', customerBToken);
      assert.equal(resB.status, 200);
      assert.equal(resB.json.data.cart.items.length, 0);

      // Customer B cannot delete Customer A's item
      const resDel = await api(`/cart/items/${trackedProduct._id}`, 'DELETE', customerBToken);
      assert.equal(resDel.status, 404);
    });

    await testStep('14. Cart: Handles product becoming inactive after being added to cart', async () => {
      await Product.findByIdAndUpdate(serviceProduct._id, { status: 'archived' });
      const { status, json } = await api('/cart', 'GET', customerAToken);
      assert.equal(status, 200);
      assert.equal(json.data.cart.hasUnavailableItems, true);
      const archivedItem = json.data.cart.items.find(
        (i) => i.productId === serviceProduct._id.toString()
      );
      assert.equal(archivedItem.isAvailable, false);
      assert.equal(archivedItem.availabilityStatus, 'unavailable');
      // Restore active status for further tests
      await Product.findByIdAndUpdate(serviceProduct._id, { status: 'active' });
    });

    await testStep('15. Cart: Remove single item from cart', async () => {
      const { status, json } = await api(`/cart/items/${serviceProduct._id}`, 'DELETE', customerAToken);
      assert.equal(status, 200);
      assert.equal(json.data.cart.items.length, 1);
      assert.equal(json.data.cart.subtotal, 300);
    });

    await testStep('16. Cart: Clear entire cart', async () => {
      const { status, json } = await api('/cart', 'DELETE', customerAToken);
      assert.equal(status, 200);
      assert.equal(json.data.cart.items.length, 0);
      assert.equal(json.data.cart.subtotal, 0);
      assert.equal(json.data.cart.totalItems, 0);
    });

    // =========================================================================
    // GROUP 2: WISHLIST TESTS
    // =========================================================================
    console.log('\n--- 2. Wishlist Tests ---');

    await testStep('17. Wishlist: Reject unauthorized guest and admin requests', async () => {
      const guestRes = await api('/wishlist', 'GET');
      assert.equal(guestRes.status, 401);

      const adminRes = await api('/wishlist', 'GET', adminToken);
      assert.equal(adminRes.status, 403);
    });

    await testStep('18. Wishlist: Retrieve empty wishlist for customer', async () => {
      const { status, json } = await api('/wishlist', 'GET', customerAToken);
      assert.equal(status, 200);
      assert.equal(json.data.wishlist.items.length, 0);
      assert.equal(json.data.wishlist.totalWishlist, 0);
    });

    await testStep('19. Wishlist: Add product & verify Store product serializer compatibility', async () => {
      const { status, json } = await api('/wishlist/items', 'POST', customerAToken, {
        productId: trackedProduct._id.toString()
      });
      assert.equal(status, 200);
      const wl = json.data.wishlist;
      assert.equal(wl.items.length, 1);
      assert.equal(wl.items[0].price, 150);
      assert.equal(wl.items[0].oldPrice, 200);
      assert.equal(wl.items[0].title, 'دفتر ملاحظات فاخر');
      assert.equal(wl.items[0].cover, 'https://example.com/notebook.jpg');
    });

    await testStep('20. Wishlist: Prevent duplicate product entries (idempotent)', async () => {
      const { status, json } = await api('/wishlist/items', 'POST', customerAToken, {
        productId: trackedProduct._id.toString()
      });
      assert.equal(status, 200);
      assert.equal(json.alreadyInWishlist, true);
      assert.equal(json.data.wishlist.items.length, 1);
    });

    await testStep('21. Wishlist: Customer ownership isolation (Customer B cannot see or remove A items)', async () => {
      const resB = await api('/wishlist', 'GET', customerBToken);
      assert.equal(resB.status, 200);
      assert.equal(resB.json.data.wishlist.items.length, 0);

      const resDel = await api(`/wishlist/items/${trackedProduct._id}`, 'DELETE', customerBToken);
      assert.equal(resDel.status, 404);
    });

    await testStep('22. Wishlist: Remove product and clear wishlist', async () => {
      await api('/wishlist/items', 'POST', customerAToken, {
        productId: serviceProduct._id.toString()
      });

      const delOne = await api(`/wishlist/items/${serviceProduct._id}`, 'DELETE', customerAToken);
      assert.equal(delOne.status, 200);
      assert.equal(delOne.json.data.wishlist.items.length, 1);

      const clearAll = await api('/wishlist', 'DELETE', customerAToken);
      assert.equal(clearAll.status, 200);
      assert.equal(clearAll.json.data.wishlist.items.length, 0);
    });

    // =========================================================================
    // GROUP 3: MOVE WISHLIST TO CART INTEGRATION TESTS
    // =========================================================================
    console.log('\n--- 3. Move Wishlist to Cart Integration Tests ---');

    await testStep('23. Integration: Move wishlist product to cart adds to cart & removes from wishlist', async () => {
      // Ensure product is in wishlist
      await api('/wishlist/items', 'POST', customerAToken, {
        productId: trackedProduct._id.toString()
      });

      const { status, json } = await api(
        `/wishlist/items/${trackedProduct._id}/move-to-cart`,
        'POST',
        customerAToken,
        { quantity: 2 }
      );
      assert.equal(status, 200);
      assert.equal(json.data.cart.items.length, 1);
      assert.equal(json.data.cart.items[0].quantity, 2);
      assert.equal(json.data.wishlist.items.length, 0);
    });

    await testStep('24. Integration: Wishlist item is retained if move-to-cart fails (insufficient stock)', async () => {
      // Add trackedProduct (stock = 5, currently 2 in cart) back to wishlist
      await api('/wishlist/items', 'POST', customerAToken, {
        productId: trackedProduct._id.toString()
      });

      // Attempt to move 4 more -> total 6 > stock 5 -> MUST FAIL
      const failRes = await api(
        `/wishlist/items/${trackedProduct._id}/move-to-cart`,
        'POST',
        customerAToken,
        { quantity: 4 }
      );
      assert.equal(failRes.status, 400);

      // Verify wishlist still contains the item!
      const wlRes = await api('/wishlist', 'GET', customerAToken);
      assert.equal(wlRes.status, 200);
      assert.equal(wlRes.json.data.wishlist.items.length, 1);
      assert.equal(wlRes.json.data.wishlist.items[0].productId, trackedProduct._id.toString());
    });

    await testStep('25. Integration: Valid move-to-cart increments existing cart item without duplicate', async () => {
      // Move 1 more (2 + 1 = 3 <= 5) -> MUST SUCCEED
      const { status, json } = await api(
        `/wishlist/items/${trackedProduct._id}/move-to-cart`,
        'POST',
        customerAToken,
        { quantity: 1 }
      );
      assert.equal(status, 200);
      assert.equal(json.data.cart.items.length, 1);
      assert.equal(json.data.cart.items[0].quantity, 3);
      assert.equal(json.data.wishlist.items.length, 0);
    });
  } finally {
    // -------------------------------------------------------------------------
    // CLEANUP: Remove only isolated test records
    // -------------------------------------------------------------------------
    console.log('\n--- Cleaning Up Isolated Test Data ---');
    const userIds = [customerA?._id, customerB?._id, adminUser?._id].filter(Boolean);
    const productIds = [trackedProduct?._id, serviceProduct?._id, inactiveProduct?._id].filter(Boolean);

    const delCarts = userIds.length ? await Cart.deleteMany({ user: { $in: userIds } }) : { deletedCount: 0 };
    const delWishlists = userIds.length ? await Wishlist.deleteMany({ user: { $in: userIds } }) : { deletedCount: 0 };
    const delProds = productIds.length ? await Product.deleteMany({ _id: { $in: productIds } }) : { deletedCount: 0 };
    const delCat = testCategory?._id ? await Category.deleteOne({ _id: testCategory._id }) : { deletedCount: 0 };
    const delUsers = userIds.length ? await User.deleteMany({ _id: { $in: userIds } }) : { deletedCount: 0 };

    console.log(
      `Cleaned up ${delUsers.deletedCount} users, ${delCarts.deletedCount} carts, ${delWishlists.deletedCount} wishlists, ${delProds.deletedCount} products, and ${delCat.deletedCount} category.`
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

runCartAndWishlistTestSuite().catch((err) => {
  console.error('Fatal error in Cart & Wishlist test suite:', err);
  process.exit(1);
});
