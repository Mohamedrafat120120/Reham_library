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

const TEST_ID = `test_set_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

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

async function runStoreSettingsTestSuite() {
  console.log('==============================================================');
  console.log(' Phase 10 Verification: Store Settings & Configuration Tests');
  console.log('==============================================================\n');

  await connectDB();

  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}/api/v1`;

  // Snapshot original StoreSetting so we ALWAYS restore it cleanly
  const originalSettingsDoc = await StoreSetting.findOne({ key: STORE_SETTING_SINGLETON_KEY }).lean();
  assert.ok(originalSettingsDoc, 'Default StoreSetting singleton must exist before tests');

  let superAdminUser = null;
  let superAdminToken = null;
  let adminUser = null;
  let adminToken = null;
  let customerUser = null;
  let customerToken = null;

  let testCategory = null;
  let testProduct = null;
  const createdOrderIds = [];

  try {
    // -------------------------------------------------------------------------
    // SETUP: Isolated Users, Category, Product
    // -------------------------------------------------------------------------
    superAdminUser = await User.create({
      fullName: 'مدير عام إعدادات',
      email: `${TEST_ID}_super@rehamtest.local`,
      password: 'SuperAdminPassword#2026',
      role: 'super_admin',
      isActive: true
    });
    superAdminToken = jwt.sign({ id: superAdminUser._id.toString(), role: 'super_admin' }, env.jwt.secret, { expiresIn: '1h' });

    adminUser = await User.create({
      fullName: 'أدمن إعدادات',
      email: `${TEST_ID}_admin@rehamtest.local`,
      password: 'AdminPassword#2026',
      role: 'admin',
      isActive: true
    });
    adminToken = jwt.sign({ id: adminUser._id.toString(), role: 'admin' }, env.jwt.secret, { expiresIn: '1h' });

    customerUser = await User.create({
      fullName: 'عميل إعدادات',
      email: `${TEST_ID}_cust@rehamtest.local`,
      phone: `010${Math.floor(10000000 + Math.random() * 90000000)}`,
      password: 'CustomerPassword#2026',
      role: 'customer',
      isActive: true
    });
    customerToken = jwt.sign({ id: customerUser._id.toString(), role: 'customer' }, env.jwt.secret, { expiresIn: '1h' });

    testCategory = await Category.create({
      code: `${TEST_ID}_cat`,
      slug: `${TEST_ID.replace(/_/g, '-')}-cat`,
      name: 'تصنيف إعدادات',
      nameEn: 'Settings Test Category',
      isActive: true
    });

    testProduct = await Product.create({
      name: 'كتاب اختبار الإعدادات',
      slug: `${TEST_ID.replace(/_/g, '-')}-book`,
      sku: `SET-BK-${Date.now().toString().slice(-5)}`,
      productType: 'book',
      price: 200,
      stockQuantity: 20,
      trackInventory: true,
      status: 'active',
      images: ['https://example.com/book.jpg'],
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
    // GROUP 1: PUBLIC STORE SETTINGS TESTS
    // =========================================================================
    console.log('--- 1. Public Store Settings Tests ---');

    await testStep('1. Public Settings: Retrieve public settings & exclude internal metadata', async () => {
      const { status, json } = await api('/store/settings', 'GET');
      assert.equal(status, 200);
      const s = json.data.settings;
      assert.equal(s.storeName, originalSettingsDoc.storeName);
      assert.equal(s.key, undefined);
      assert.equal(s._id, undefined);
      assert.equal(s.updatedBy, undefined);
      assert.ok(Array.isArray(s.shipping.governorateRates));
      assert.equal(s.shipping.governorateRates.length, 27);
    });

    await testStep('2. Public Settings: Show active banner & hide inactive banner', async () => {
      // Deactivate banner via admin
      await api('/admin/settings', 'PATCH', adminToken, {
        specialOfferBanner: { isActive: false }
      });

      const hiddenRes = await api('/store/settings', 'GET');
      assert.equal(hiddenRes.status, 200);
      assert.equal(hiddenRes.json.data.settings.specialOfferBanner, null);

      // Reactivate banner with custom title
      await api('/admin/settings', 'PATCH', adminToken, {
        specialOfferBanner: { isActive: true, title: 'عرض خاص مؤقت' }
      });

      const shownRes = await api('/store/settings', 'GET');
      assert.equal(shownRes.status, 200);
      assert.equal(shownRes.json.data.settings.specialOfferBanner.isActive, true);
      assert.equal(shownRes.json.data.settings.specialOfferBanner.title, 'عرض خاص مؤقت');
    });

    // =========================================================================
    // GROUP 2: ADMIN AUTHORIZATION & VALIDATION TESTS
    // =========================================================================
    console.log('\n--- 2. Admin Authorization & Validation Tests ---');

    await testStep('3. Auth: Customer token & unauthenticated requests rejected from /admin/settings', async () => {
      const guestRes = await api('/admin/settings', 'GET');
      assert.equal(guestRes.status, 401);

      const custGet = await api('/admin/settings', 'GET', customerToken);
      assert.equal(custGet.status, 403);

      const custPatch = await api('/admin/settings', 'PATCH', customerToken, { storeName: 'اختراق' });
      assert.equal(custPatch.status, 403);
    });

    await testStep('4. Auth: Regular Admin can update storefront info, contact, socialLinks & preserve unspecified fields', async () => {
      const { status, json } = await api('/admin/settings', 'PATCH', adminToken, {
        slogan: 'شعار محدث مؤقتاً',
        contact: { supportPhone: '01099887766' },
        socialLinks: { facebook: 'https://facebook.com/rehambookstore-test' }
      });
      assert.equal(status, 200);
      const s = json.data.settings;
      assert.equal(s.slogan, 'شعار محدث مؤقتاً');
      assert.equal(s.contact.supportPhone, '01099887766');
      // Preserved unspecified nested fields
      assert.equal(s.contact.email, originalSettingsDoc.contact.email);
      assert.equal(s.socialLinks.instagram, originalSettingsDoc.socialLinks.instagram);
    });

    await testStep('5. Auth: Regular Admin is rejected (403) when attempting to edit sensitive payment or shipping settings', async () => {
      const resCod = await api('/admin/settings', 'PATCH', adminToken, {
        cashOnDeliveryEnabled: true
      });
      assert.equal(resCod.status, 403);

      const resShip = await api('/admin/settings', 'PATCH', adminToken, {
        shipping: { defaultFee: 99 }
      });
      assert.equal(resShip.status, 403);
    });

    await testStep('6. Validation: Reject unknown fields (mass-assignment), invalid URLs, invalid phones & bad governorates', async () => {
      const badKey = await api('/admin/settings', 'PATCH', superAdminToken, {
        key: 'hacked',
        unknownField: 123
      });
      assert.equal(badKey.status, 400);

      const badUrl = await api('/admin/settings', 'PATCH', adminToken, {
        socialLinks: { facebook: 'not-a-valid-url' }
      });
      assert.equal(badUrl.status, 400);

      const badPhone = await api('/admin/settings', 'PATCH', adminToken, {
        contact: { supportPhone: '12345' }
      });
      assert.equal(badPhone.status, 400);

      const badGov = await api('/admin/settings', 'PATCH', superAdminToken, {
        shipping: { governorateRates: [{ id: 'unknown_gov', fee: 50 }] }
      });
      assert.equal(badGov.status, 400);
    });

    // =========================================================================
    // GROUP 3: SUPER ADMIN SHIPPING/PAYMENT & CHECKOUT INTEGRATION
    // =========================================================================
    console.log('\n--- 3. Super Admin Shipping/Payment & Checkout Integration ---');

    const validShipping = {
      fullName: 'أحمد علي محمود',
      phone: '01012345678',
      governorateId: 'cairo',
      city: 'مدينة نصر',
      address: 'شارع عباس العقاد، عمارة 15'
    };

    let orderBeforeUpdate = null;

    await testStep('7. Integration: Place order with initial Cairo shipping fee, then update Cairo fee & enable COD via Super Admin', async () => {
      // Order 1 with initial Cairo fee (35 EGP)
      await api('/cart/items', 'POST', customerToken, { productId: testProduct._id.toString(), quantity: 1 });
      const ord1Res = await api('/orders/checkout', 'POST', customerToken, {
        shippingAddress: validShipping,
        paymentMethod: 'instapay'
      });
      assert.equal(ord1Res.status, 201);
      orderBeforeUpdate = ord1Res.json.data.order;
      createdOrderIds.push(orderBeforeUpdate.id);
      assert.equal(orderBeforeUpdate.pricing.shippingFee, 35);

      // Super Admin updates Cairo fee to 55 EGP and enables COD
      const patchRes = await api('/admin/settings', 'PATCH', superAdminToken, {
        cashOnDeliveryEnabled: true,
        shipping: {
          governorateRates: [{ id: 'cairo', fee: 55 }]
        },
        instaPay: {
          instructions: 'تعليمات محدثة للاختبار'
        }
      });
      assert.equal(patchRes.status, 200);
      assert.equal(patchRes.json.data.settings.cashOnDeliveryEnabled, true);
      const updatedCairo = patchRes.json.data.settings.shipping.governorateRates.find((g) => g.id === 'cairo');
      assert.equal(updatedCairo.fee, 55);
      // Other governorates remain preserved
      assert.equal(patchRes.json.data.settings.shipping.governorateRates.length, 27);
    });

    await testStep('8. Integration: New checkout uses updated Cairo fee (55 EGP) & COD; existing order snapshot unchanged', async () => {
      await api('/cart/items', 'POST', customerToken, { productId: testProduct._id.toString(), quantity: 1 });
      const ord2Res = await api('/orders/checkout', 'POST', customerToken, {
        shippingAddress: validShipping,
        paymentMethod: 'cash_on_delivery'
      });
      assert.equal(ord2Res.status, 201);
      const orderAfterUpdate = ord2Res.json.data.order;
      createdOrderIds.push(orderAfterUpdate.id);

      assert.equal(orderAfterUpdate.pricing.shippingFee, 55);
      assert.equal(orderAfterUpdate.pricing.total, 255);
      assert.equal(orderAfterUpdate.payment.method, 'cash_on_delivery');
      assert.equal(orderAfterUpdate.payment.status, 'pending');

      // Existing Order 1 snapshot MUST remain 35 EGP!
      const checkOrd1 = await Order.findById(orderBeforeUpdate.id);
      assert.equal(checkOrd1.pricing.shippingFee, 35);

      // Singleton check: strictly 1 StoreSetting document
      const count = await StoreSetting.countDocuments();
      assert.equal(count, 1);
    });
  } finally {
    // -------------------------------------------------------------------------
    // RESTORE & CLEANUP: Restore original StoreSetting and remove test records
    // -------------------------------------------------------------------------
    console.log('\n--- Restoring Original StoreSetting & Cleaning Up Test Data ---');
    if (originalSettingsDoc) {
      const { _id, __v, createdAt, updatedAt, ...restoreFields } = originalSettingsDoc;
      await StoreSetting.replaceOne({ key: STORE_SETTING_SINGLETON_KEY }, restoreFields);
    }

    const userIds = [superAdminUser?._id, adminUser?._id, customerUser?._id].filter(Boolean);
    const delOrders = createdOrderIds.length ? await Order.deleteMany({ _id: { $in: createdOrderIds } }) : { deletedCount: 0 };
    const delCarts = userIds.length ? await Cart.deleteMany({ user: { $in: userIds } }) : { deletedCount: 0 };
    const delProd = testProduct?._id ? await Product.deleteOne({ _id: testProduct._id }) : { deletedCount: 0 };
    const delCat = testCategory?._id ? await Category.deleteOne({ _id: testCategory._id }) : { deletedCount: 0 };
    const delUsers = userIds.length ? await User.deleteMany({ _id: { $in: userIds } }) : { deletedCount: 0 };

    console.log(
      `Restored StoreSetting singleton. Cleaned up ${delUsers.deletedCount} users, ${delOrders.deletedCount} orders, ${delCarts.deletedCount} carts, ${delProd.deletedCount} product, ${delCat.deletedCount} category.`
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

runStoreSettingsTestSuite().catch((err) => {
  console.error('Fatal error in Store Settings test suite:', err);
  process.exit(1);
});
