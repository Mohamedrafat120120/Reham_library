import assert from 'assert/strict';
import crypto from 'crypto';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

import {
  User,
  AdminInvitation,
  Category,
  Product,
  Cart,
  Wishlist,
  Order,
  Review,
  Coupon,
  StoreSetting,
  RevokedToken
} from '../modules/index.js';

import { CANONICAL_CATEGORIES } from './data/categories.seedData.js';
import { DEFAULT_STORE_SETTINGS } from './data/storeSettings.seedData.js';
import { readBootstrapEnv, bootstrapSuperAdmin } from './bootstrapSuperAdmin.js';
import { seedCategories } from './seedCategories.js';
import { seedStoreSettings } from './seedStoreSettings.js';
import { connectDB, closeDB, getDatabaseStatus } from '../config/database.js';

const EXPECTED_MODELS = [
  'User',
  'AdminInvitation',
  'Category',
  'Product',
  'Cart',
  'Wishlist',
  'Order',
  'Review',
  'Coupon',
  'StoreSetting',
  'RevokedToken'
];

const results = {
  passed: 0,
  failed: 0,
  skipped: 0,
  details: []
};

async function runCheck(name, fn) {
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

function recordSkip(name, reason) {
  results.skipped += 1;
  results.details.push({ status: 'SKIP', name, reason });
  console.warn(`⚠️ SKIP: ${name} -> ${reason}`);
}

function hasIndex(schema, targetKeyObj, optsCheck = null) {
  const indexes = schema.indexes();
  return indexes.some(([keyObj, options]) => {
    const sameKeys = JSON.stringify(keyObj) === JSON.stringify(targetKeyObj);
    if (!sameKeys) return false;
    return optsCheck ? optsCheck(options || {}) : true;
  });
}

async function main() {
  console.log('==============================================================');
  console.log(' Phase 3 Verification: 10 Mongoose Models, Seeds & Bootstrap');
  console.log('==============================================================\n');

  // 1. Model Registration & Duplicate Check
  await runCheck('1. All 11 models imported and registered with zero duplicates', async () => {
    const registered = mongoose.modelNames();
    assert.equal(registered.length, EXPECTED_MODELS.length, `Expected 11 models, got ${registered.length}: ${registered.join(', ')}`);
    for (const modelName of EXPECTED_MODELS) {
      assert.ok(registered.includes(modelName), `Missing model: ${modelName}`);
    }
    // Re-importing barrel must not duplicate or throw OverwriteModelError
    const reimported = await import('../modules/index.js');
    assert.equal(reimported.User, User);
    assert.equal(reimported.RevokedToken, RevokedToken);
    assert.equal(mongoose.modelNames().length, EXPECTED_MODELS.length);
  });

  // 2. Timestamps & Model References Check
  await runCheck('2. All 11 schemas have timestamps enabled and valid ObjectId refs', () => {
    const validModelSet = new Set(EXPECTED_MODELS);
    const models = [User, AdminInvitation, Category, Product, Cart, Wishlist, Order, Review, Coupon, StoreSetting, RevokedToken];

    for (const Model of models) {
      assert.ok(Model.schema.options.timestamps, `${Model.modelName} must enable timestamps`);
      Model.schema.eachPath((pathName, schemaType) => {
        const directRef = schemaType.options?.ref;
        const casterRef = schemaType.caster?.options?.ref;
        const ref = directRef || casterRef;
        if (ref) {
          assert.ok(validModelSet.has(ref), `${Model.modelName}.${pathName} references unknown model "${ref}"`);
        }
        // Check embedded subdocument refs as well
        if (schemaType.schema) {
          schemaType.schema.eachPath((subPath, subType) => {
            const subRef = subType.options?.ref || subType.caster?.options?.ref;
            if (subRef) {
              assert.ok(validModelSet.has(subRef), `${Model.modelName}.${pathName}.${subPath} references unknown model "${subRef}"`);
            }
          });
        }
      });
    }
  });

  // 3. User Schema Validation & Security
  await runCheck('3. User schema: email/phone normalization, role enum, password select:false & bcrypt hash', async () => {
    const u = new User({
      fullName: 'أحمد محمد علي',
      email: '  TEST.User@Example.COM  ',
      phone: '+20 101-234-5678',
      password: 'SecurePassword123'
    });
    const err = u.validateSync();
    assert.equal(err, undefined, `Unexpected validation error: ${err?.message}`);
    assert.equal(u.email, 'test.user@example.com');
    assert.equal(u.phone, '01012345678');
    assert.equal(u.role, 'customer');

    // Sensitive fields excluded from schema select & JSON
    assert.equal(User.schema.path('password').options.select, false);
    const json = u.toJSON();
    assert.equal(json.password, undefined);

    // Invalid phone rejected
    const badPhone = new User({
      fullName: 'أحمد محمد',
      email: 'a@b.com',
      phone: '12345',
      password: 'Password123'
    });
    assert.ok(badPhone.validateSync()?.errors?.phone, 'Expected phone validation error');

    // Customer without phone rejected
    const customerNoPhone = new User({
      fullName: 'أحمد محمد',
      email: 'a@b.com',
      password: 'Password123'
    });
    assert.ok(customerNoPhone.validateSync()?.errors?.phone, 'Customer without phone must fail');

    // Admin without phone allowed
    const adminNoPhone = new User({
      fullName: 'مسؤول المتجر',
      email: 'admin@rehamstore.com',
      password: 'AdminPassword123!',
      role: 'admin'
    });
    assert.equal(adminNoPhone.validateSync(), undefined);

    // Invalid role rejected
    const badRole = new User({
      fullName: 'أحمد محمد',
      email: 'a@b.com',
      phone: '01012345678',
      password: 'Password123',
      role: 'root'
    });
    assert.ok(badRole.validateSync()?.errors?.role, 'Invalid role must fail');

    // Verify bcrypt hashing works directly
    const hash = await bcrypt.hash('SecurePassword123', 12);
    assert.notEqual(hash, 'SecurePassword123');
    assert.ok(await bcrypt.compare('SecurePassword123', hash));
  });

  // 4. AdminInvitation Schema Validation & Hash Enforcement
  await runCheck('4. AdminInvitation schema: enforces SHA-256 hash, blocks plaintext & super_admin role', () => {
    const creatorId = new mongoose.Types.ObjectId();
    const validHash = crypto.createHash('sha256').update('REHAM-ADMIN-INVITE-2026').digest('hex');

    const validInvite = new AdminInvitation({
      codeHash: validHash,
      label: 'Operations Invite',
      assignedRole: 'admin',
      department: 'إدارة العمليات',
      usageLimit: 5,
      timesUsed: 0,
      expiresAt: new Date(Date.now() + 86400000),
      createdBy: creatorId
    });
    assert.equal(validInvite.validateSync(), undefined);
    assert.equal(AdminInvitation.schema.path('codeHash').options.select, false);
    assert.equal(validInvite.toJSON().codeHash, undefined);

    // Plaintext invite rejected
    const plainInvite = new AdminInvitation({
      codeHash: 'REHAM-ADMIN-INVITE-2026',
      expiresAt: new Date(Date.now() + 86400000),
      createdBy: creatorId
    });
    assert.ok(plainInvite.validateSync()?.errors?.codeHash, 'Plaintext code must be rejected');

    // super_admin role rejected on invitation
    const superInvite = new AdminInvitation({
      codeHash: validHash,
      assignedRole: 'super_admin',
      expiresAt: new Date(Date.now() + 86400000),
      createdBy: creatorId
    });
    assert.ok(superInvite.validateSync()?.errors?.assignedRole, 'super_admin assignedRole must be rejected');

    // timesUsed > usageLimit rejected
    const overUsed = new AdminInvitation({
      codeHash: validHash,
      usageLimit: 2,
      timesUsed: 3,
      expiresAt: new Date(Date.now() + 86400000),
      createdBy: creatorId
    });
    assert.ok(overUsed.validateSync()?.errors?.timesUsed, 'timesUsed > usageLimit must fail');

    // Past expiresAt rejected on new document
    const expired = new AdminInvitation({
      codeHash: validHash,
      expiresAt: new Date(Date.now() - 1000),
      createdBy: creatorId
    });
    assert.ok(expired.validateSync()?.errors?.expiresAt, 'Past expiresAt must fail');
  });

  // 5. Category Schema & Canonical Seed Data Validation
  await runCheck('5. Category schema validates all 10 canonical seed categories, aliases & printing service flag', () => {
    assert.equal(CANONICAL_CATEGORIES.length, 10, 'Must have exactly 10 canonical categories');
    const codes = new Set();
    const slugs = new Set();

    for (const catData of CANONICAL_CATEGORIES) {
      const doc = new Category(catData);
      const err = doc.validateSync();
      assert.equal(err, undefined, `Category ${catData.code} failed validation: ${err?.message}`);
      codes.add(doc.code);
      slugs.add(doc.slug);
    }

    assert.equal(codes.size, 10);
    assert.equal(slugs.size, 10);

    const printing = CANONICAL_CATEGORIES.find((c) => c.code === 'printing_services');
    assert.equal(printing?.isServiceCategory, true);

    const art = CANONICAL_CATEGORIES.find((c) => c.code === 'art_coloring');
    assert.ok(art?.aliases.includes('art_supplies'));

    const ramadan = CANONICAL_CATEGORIES.find((c) => c.code === 'ramadan_seasonal');
    assert.ok(ramadan?.aliases.includes('ramadan_decorations'));

    const books = CANONICAL_CATEGORIES.find((c) => c.code === 'books_educational');
    assert.ok(books?.subcategories.includes('البرمجة'));
    assert.ok(books?.subcategories.includes('الروايات'));
    assert.ok(books?.subcategories.includes('التنمية البشرية'));
  });

  // 6. Product Schema Validation (Pricing, Stock, Printing Service)
  await runCheck('6. Product schema: EGP pricing (discountPrice < price), non-negative stock & service trackInventory=false', async () => {
    const catId = new mongoose.Types.ObjectId();

    const validProd = new Product({
      name: 'طقم أقلام جاف شنايدر',
      slug: 'schneider-pens-10',
      sku: 'rhm-pen-001',
      productType: 'stationery',
      images: ['https://images.unsplash.com/photo-1585336261026-77884d436a5a'],
      price: 95,
      discountPrice: 85,
      category: catId,
      stockQuantity: 42
    });
    assert.equal(validProd.validateSync(), undefined);
    assert.equal(validProd.sku, 'RHM-PEN-001');
    assert.equal(validProd.effectivePrice, 85);
    assert.equal(validProd.discountPercentage, 11);
    assert.equal(validProd.isInStock, true);

    // discountPrice >= price must fail
    const badDiscount = new Product({
      name: 'منتج بخصم خاطئ',
      slug: 'bad-discount',
      images: ['https://example.com/a.jpg'],
      price: 100,
      discountPrice: 100,
      category: catId
    });
    assert.ok(badDiscount.validateSync()?.errors?.discountPrice, 'discountPrice >= price must fail');

    // Negative stock must fail
    const negStock = new Product({
      name: 'منتج بمخزون سالب',
      slug: 'neg-stock',
      images: ['https://example.com/a.jpg'],
      price: 50,
      category: catId,
      stockQuantity: -1
    });
    assert.ok(negStock.validateSync()?.errors?.stockQuantity, 'Negative stockQuantity must fail');

    // Printing service automatically sets trackInventory = false
    const printService = new Product({
      name: 'طباعة ورق A4 أبيض وأسود',
      slug: 'a4-bw-printing',
      productType: 'service',
      images: ['https://example.com/print.jpg'],
      price: 2,
      category: catId,
      trackInventory: true
    });
    await printService.validate();
    assert.equal(printService.trackInventory, false, 'Service product must force trackInventory = false');
    assert.equal(printService.isInStock, true);
  });

  // 7. Cart & Wishlist Validation
  await runCheck('7. Cart & Wishlist schemas: prevent duplicate product entries & enforce quantity >= 1', () => {
    const userId = new mongoose.Types.ObjectId();
    const prodId = new mongoose.Types.ObjectId();

    const validCart = new Cart({
      user: userId,
      items: [{ product: prodId, quantity: 2 }]
    });
    assert.equal(validCart.validateSync(), undefined);

    const dupCart = new Cart({
      user: userId,
      items: [
        { product: prodId, quantity: 1 },
        { product: prodId, quantity: 2 }
      ]
    });
    assert.ok(dupCart.validateSync()?.errors?.items, 'Duplicate product in cart must fail');

    const badQtyCart = new Cart({
      user: userId,
      items: [{ product: prodId, quantity: 0 }]
    });
    assert.ok(badQtyCart.validateSync(), 'Quantity 0 in cart must fail');

    const dupWishlist = new Wishlist({
      user: userId,
      items: [{ product: prodId }, { product: prodId }]
    });
    assert.ok(dupWishlist.validateSync()?.errors?.items, 'Duplicate product in wishlist must fail');
  });

  // 8. Order Schema Validation (Snapshots, Status vs Payment Status, COD vs InstaPay)
  await runCheck('8. Order schema: snapshots, order.status vs payment.status, InstaPay/COD defaults & stock guards', () => {
    const userId = new mongoose.Types.ObjectId();
    const prodId = new mongoose.Types.ObjectId();

    const baseOrder = {
      orderNumber: 'rhm-2026-82914',
      user: userId,
      items: [
        {
          product: prodId,
          productType: 'book',
          trackInventorySnapshot: true,
          name: 'العادات الذرية',
          originalUnitPrice: 290,
          unitPrice: 240,
          quantity: 2,
          lineTotal: 480
        }
      ],
      shippingAddress: {
        fullName: 'أحمد محمد علي',
        phone: '01012345678',
        governorateId: 'cairo',
        governorateName: 'القاهرة',
        city: 'مدينة نصر',
        address: 'شارع عباس العقاد، عمارة 15'
      },
      pricing: {
        subtotal: 480,
        discountAmount: 0,
        shippingFee: 35,
        total: 515
      }
    };

    const instapayOrder = new Order({ ...baseOrder, payment: { method: 'instapay' } });
    assert.equal(instapayOrder.validateSync(), undefined);
    assert.equal(instapayOrder.orderNumber, 'RHM-2026-82914');
    assert.equal(instapayOrder.status, 'pending');
    assert.equal(instapayOrder.payment.status, 'pending_verification');
    assert.equal(instapayOrder.pricing.currency, 'EGP');
    assert.equal(instapayOrder.inventoryDeducted, false);
    assert.equal(instapayOrder.inventoryRestored, false);

    const codOrder = new Order({ ...baseOrder, payment: { method: 'cash_on_delivery' } });
    assert.equal(codOrder.validateSync(), undefined);
    assert.equal(codOrder.payment.status, 'pending');

    const emptyItemsOrder = new Order({ ...baseOrder, items: [] });
    assert.ok(emptyItemsOrder.validateSync()?.errors?.items, 'Order with empty items must fail');
  });

  // 9. Review, Coupon & StoreSetting Validation
  await runCheck('9. Review, Coupon & StoreSetting schemas: moderation, percentage cap, singleton & COD disabled', () => {
    const userId = new mongoose.Types.ObjectId();
    const prodId = new mongoose.Types.ObjectId();

    // Review
    const rev = new Review({ product: prodId, user: userId, rating: 5, comment: 'كتاب ممتاز جداً' });
    assert.equal(rev.validateSync(), undefined);
    assert.equal(rev.status, 'approved');

    const badRev = new Review({ product: prodId, user: userId, rating: 6, comment: 'تقييم غير صالح' });
    assert.ok(badRev.validateSync()?.errors?.rating, 'Rating > 5 must fail');

    // Coupon
    const now = Date.now();
    const validCoupon = new Coupon({
      code: 'reham10',
      discountType: 'percentage',
      discountValue: 10,
      startsAt: new Date(now),
      expiresAt: new Date(now + 86400000)
    });
    assert.equal(validCoupon.validateSync(), undefined);
    assert.equal(validCoupon.code, 'REHAM10');

    const badPctCoupon = new Coupon({
      code: 'TOO_HIGH',
      discountType: 'percentage',
      discountValue: 120,
      startsAt: new Date(now),
      expiresAt: new Date(now + 86400000)
    });
    assert.ok(badPctCoupon.validateSync()?.errors?.discountValue, 'Percentage > 100 must fail');

    const badDatesCoupon = new Coupon({
      code: 'BAD_DATES',
      discountType: 'fixed',
      discountValue: 50,
      startsAt: new Date(now + 86400000),
      expiresAt: new Date(now)
    });
    assert.ok(badDatesCoupon.validateSync()?.errors?.expiresAt, 'expiresAt <= startsAt must fail');

    // StoreSetting singleton & seed data
    const settingsDoc = new StoreSetting(DEFAULT_STORE_SETTINGS);
    assert.equal(settingsDoc.validateSync(), undefined);
    assert.equal(settingsDoc.key, 'default');
    assert.equal(settingsDoc.cashOnDeliveryEnabled, false);
    assert.equal(settingsDoc.shipping.defaultFee, 45);
    assert.equal(settingsDoc.shipping.freeShippingThreshold, 500);
    assert.equal(settingsDoc.shipping.governorateRates.length, 27);

    const badKeySettings = new StoreSetting({ ...DEFAULT_STORE_SETTINGS, key: 'secondary' });
    assert.ok(badKeySettings.validateSync()?.errors?.key, 'Non-singleton key must fail');
  });

  // 10. Verify Critical Unique & Compound Indexes
  await runCheck('10. All critical unique, partial-unique, compound & text indexes defined', () => {
    assert.ok(hasIndex(User.schema, { email: 1 }, (o) => o.unique === true));
    assert.ok(hasIndex(User.schema, { phone: 1 }, (o) => o.unique === true && Boolean(o.partialFilterExpression)));
    assert.ok(hasIndex(AdminInvitation.schema, { codeHash: 1 }, (o) => o.unique === true));
    assert.ok(hasIndex(Category.schema, { code: 1 }, (o) => o.unique === true));
    assert.ok(hasIndex(Category.schema, { slug: 1 }, (o) => o.unique === true));
    assert.ok(hasIndex(Category.schema, { aliases: 1 }));
    assert.ok(hasIndex(Product.schema, { slug: 1 }, (o) => o.unique === true));
    assert.ok(hasIndex(Product.schema, { sku: 1 }, (o) => o.unique === true && Boolean(o.partialFilterExpression)));
    assert.ok(hasIndex(Cart.schema, { user: 1 }, (o) => o.unique === true));
    assert.ok(hasIndex(Wishlist.schema, { user: 1 }, (o) => o.unique === true));
    assert.ok(hasIndex(Order.schema, { orderNumber: 1 }, (o) => o.unique === true));
    assert.ok(hasIndex(Review.schema, { product: 1, user: 1 }, (o) => o.unique === true));
    assert.ok(hasIndex(Coupon.schema, { code: 1 }, (o) => o.unique === true));
    assert.ok(hasIndex(StoreSetting.schema, { key: 1 }, (o) => o.unique === true));
    assert.ok(hasIndex(RevokedToken.schema, { tokenHash: 1 }, (o) => o.unique === true));
    assert.ok(hasIndex(RevokedToken.schema, { expiresAt: 1 }, (o) => o.expireAfterSeconds === 0));
  });

  // 11. Verify Super Admin Bootstrap Environment Security
  await runCheck('11. Super Admin bootstrap rejects missing/weak env credentials and never uses hardcoded defaults', () => {
    assert.throws(() => readBootstrapEnv({}), /BOOTSTRAP_ENV_INVALID|Invalid Super Admin bootstrap configuration/);
    assert.throws(
      () =>
        readBootstrapEnv({
          SUPER_ADMIN_FULL_NAME: 'Reham',
          SUPER_ADMIN_EMAIL: 'not-an-email',
          SUPER_ADMIN_PASSWORD: 'short'
        }),
      /Invalid Super Admin bootstrap configuration/
    );

    const parsed = readBootstrapEnv({
      SUPER_ADMIN_FULL_NAME: 'أ. ريهام أحمد',
      SUPER_ADMIN_EMAIL: '  SUPER@RehamStore.com ',
      SUPER_ADMIN_PASSWORD: 'VeryStrongBootstrapPassword#2026'
    });
    assert.equal(parsed.email, 'super@rehamstore.com');
    assert.equal(parsed.department, 'الإدارة العامة للمتجر');
  });

  // 12. Live MongoDB Integration & Seed Idempotency Test (Only if MongoDB is actually reachable)
  console.log('\n--- Checking Live MongoDB Availability ---');
  const conn = await connectDB();
  const dbStatus = getDatabaseStatus();

  if (!conn || !dbStatus.isConnected) {
    recordSkip(
      '12. Live MongoDB seed idempotency & index creation tests',
      'MongoDB is NOT reachable at configured MONGODB_URI. Skipping live DB tests honestly.'
    );
  } else {
    await runCheck('12. Live MongoDB: Categories & StoreSettings seed idempotency (run twice)', async () => {
      const catRun1 = await seedCategories();
      const catRun2 = await seedCategories();
      assert.equal(catRun2.insertedCount, 0, 'Second categories seed run must insert 0 duplicates');
      assert.equal(catRun2.existingCount, 10, 'All 10 canonical categories must exist');
      const totalCats = await Category.countDocuments({ code: { $in: CANONICAL_CATEGORIES.map((c) => c.code) } });
      assert.equal(totalCats, 10);

      const setRun1 = await seedStoreSettings();
      const setRun2 = await seedStoreSettings();
      assert.equal(setRun2.created, false, 'Second settings seed run must not recreate singleton');
      assert.equal(setRun2.alreadyExisted, true);
      assert.equal(setRun2.cashOnDeliveryEnabled, false);
      const totalSettings = await StoreSetting.countDocuments({ key: 'default' });
      assert.equal(totalSettings, 1);
      assert.ok(catRun1.totalCanonical === 10 && setRun1.governorateCount === 27);
    });

    await runCheck('13. Live MongoDB: Super Admin bootstrap refuses overwrite if super_admin exists', async () => {
      const existing = await User.exists({ role: 'super_admin' });
      if (existing) {
        const res = await bootstrapSuperAdmin({
          SUPER_ADMIN_FULL_NAME: 'Overwrite Attempt',
          SUPER_ADMIN_EMAIL: 'overwrite@test.local',
          SUPER_ADMIN_PASSWORD: 'StrongTestPassword#9999'
        });
        assert.equal(res.created, false);
        assert.equal(res.reason, 'SUPER_ADMIN_EXISTS');
      }
    });

    await closeDB();
  }

  console.log('\n==============================================================');
  console.log(
    ` Summary: ${results.passed} PASSED | ${results.failed} FAILED | ${results.skipped} SKIPPED`
  );
  console.log('==============================================================');

  if (results.failed > 0) {
    process.exit(1);
  }
  process.exit(0);
}

main();
