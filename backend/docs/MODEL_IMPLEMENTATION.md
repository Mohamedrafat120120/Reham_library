# Phase 3: Mongoose Models & Database Seeding — Implementation Documentation

**Phase:** 3 — Mongoose Models & Database Seeding  
**Source of Truth:** `backend/docs/DATABASE_DESIGN.md`  
**Status:** Models, Seeds, and Super Admin Bootstrap Implemented & Verified (Schema/Unit Level; Live MongoDB Pending Local/Atlas Instance)

---

## 1. Implemented Mongoose Models (10 Collections)

All models live under `backend/src/modules/` with safe singleton registration (`mongoose.models.<Name> || mongoose.model('<Name>', schema)`), preventing `OverwriteModelError` and duplicate registrations.

| # | Model Name | Collection | File Path | Key Exports |
| :-: | :--- | :--- | :--- | :--- |
| 1 | **`User`** | `users` | `src/modules/users/user.model.js` | `User`, `USER_ROLES` |
| 2 | **`AdminInvitation`** | `admin_invitations` | `src/modules/admin-invitations/adminInvitation.model.js` | `AdminInvitation`, `INVITATION_ASSIGNED_ROLES` |
| 3 | **`Category`** | `categories` | `src/modules/categories/category.model.js` | `Category`, `CATEGORY_GROUPS` |
| 4 | **`Product`** | `products` | `src/modules/products/product.model.js` | `Product`, `PRODUCT_TYPES`, `PRODUCT_STATUSES` |
| 5 | **`Cart`** | `carts` | `src/modules/carts/cart.model.js` | `Cart` |
| 6 | **`Wishlist`** | `wishlists` | `src/modules/wishlists/wishlist.model.js` | `Wishlist` |
| 7 | **`Order`** | `orders` | `src/modules/orders/order.model.js` | `Order`, `ORDER_STATUSES`, `PAYMENT_METHODS`, `PAYMENT_STATUSES`, `ORDER_CURRENCIES` |
| 8 | **`Review`** | `reviews` | `src/modules/reviews/review.model.js` | `Review`, `REVIEW_STATUSES` |
| 9 | **`Coupon`** | `coupons` | `src/modules/coupons/coupon.model.js` | `Coupon`, `COUPON_DISCOUNT_TYPES` |
| 10 | **`StoreSetting`** | `store_settings` | `src/modules/store-settings/storeSetting.model.js` | `StoreSetting`, `STORE_SETTING_SINGLETON_KEY` |
| 11 | **`RevokedToken`** | `revoked_tokens` | `src/modules/auth/revokedToken.model.js` | `RevokedToken` (SHA-256 `tokenHash`, TTL index on `expiresAt`) |

Supporting files:
* **Barrel Export:** `src/modules/index.js` — Exports all 11 models and enums cleanly.
* **Shared Validation Utilities:** `src/utils/validators.js` — Stateless regexes and pure normalization/rounding helpers (`EMAIL_REGEX`, `EGYPTIAN_PHONE_REGEX`, `SHA256_HEX_REGEX`, `URL_OR_PATH_REGEX`, `normalizeEgyptianPhone`, `isValidEgyptianPhone`, `isValidUrlOrPath`, `isInteger`, `roundCurrency`).

---

## 2. Schema Relationships & Embedded Subdocuments

### ObjectId References (All Verified Against Registered Model Names)

| Model | Field Path | Referenced Model (`ref`) | Relationship |
| :--- | :--- | :--- | :--- |
| `User` | `invitation` | `AdminInvitation` | `N:1` (optional, admin onboarding audit) |
| `AdminInvitation` | `createdBy` | `User` | `N:1` (required, `super_admin` creator) |
| `Product` | `category` | `Category` | `N:1` (required) |
| `Cart` | `user` | `User` | `1:1` (unique, required) |
| `Cart` | `items[].product` | `Product` | `N:M` (live product reference) |
| `Cart` | `appliedCoupon` | `Coupon` | `N:1` (optional) |
| `Wishlist` | `user` | `User` | `1:1` (unique, required) |
| `Wishlist` | `items[].product` | `Product` | `N:M` (live product reference) |
| `Order` | `user` | `User` | `N:1` (required) |
| `Order` | `items[].product` | `Product` | `N:1` (traceability/restock alongside snapshot) |
| `Order` | `coupon.couponId` | `Coupon` | `N:1` (optional, alongside snapshot) |
| `Order` | `payment.verifiedBy` | `User` | `N:1` (optional, verifying admin) |
| `Order` | `statusHistory[].changedBy` | `User` | `N:1` (optional, acting user/admin) |
| `Review` | `product` | `Product` | `N:1` (required) |
| `Review` | `user` | `User` | `N:1` (required) |
| `Review` | `moderatedBy` | `User` | `N:1` (optional, moderating admin) |
| `Coupon` | `applicableCategories[]` | `Category` | `N:M` (optional scope) |
| `Coupon` | `applicableProducts[]` | `Product` | `N:M` (optional scope) |
| `Coupon` | `createdBy` | `User` | `N:1` (optional, creating admin) |
| `StoreSetting` | `updatedBy` | `User` | `N:1` (optional, last updating admin) |

### Embedded Subdocuments (`{ _id: false }`)
* **`User`:** `passwordReset`, `defaultShippingAddress`
* **`Category`:** `uiTheme`
* **`Product`:** `specifications`
* **`Cart`:** `items[]` (`cartItemSchema`)
* **`Wishlist`:** `items[]` (`wishlistItemSchema`)
* **`Order`:** `items[]` (`orderItemSnapshotSchema`), `shippingAddress`, `pricing`, `coupon` (`orderCouponSnapshotSchema`), `payment`, `statusHistory[]`
* **`StoreSetting`:** `contact`, `instaPay`, `shipping` (containing `governorateRates[]`), `socialLinks`, `specialOfferBanner`

---

## 3. Indexes Summary

| Model | Indexes |
| :--- | :--- |
| **`User`** | `{ email: 1 }` (**unique**), `{ phone: 1 }` (**unique**, `partialFilterExpression: { phone: { $type: 'string' } }`), `{ role: 1, isActive: 1 }` |
| **`AdminInvitation`** | `{ codeHash: 1 }` (**unique**), `{ isActive: 1, expiresAt: 1 }` |
| **`Category`** | `{ code: 1 }` (**unique**), `{ slug: 1 }` (**unique**), `{ aliases: 1 }`, `{ isActive: 1, featured: 1, displayOrder: 1 }`, `{ group: 1, isActive: 1 }`, Text index (`name`, `nameEn`, `description`, `subcategories`) |
| **`Product`** | `{ slug: 1 }` (**unique**), `{ sku: 1 }` (**unique**, `partialFilterExpression: { sku: { $type: 'string' } }`), `{ category: 1, status: 1, subcategory: 1 }`, `{ status: 1, price: 1 }`, `{ status: 1, discountPrice: 1 }`, `{ status: 1, isFeatured: 1 }`, `{ status: 1, isBestSeller: 1, reviewsCount: -1 }`, `{ status: 1, isNewArrival: 1, createdAt: -1 }`, `{ status: 1, isSpecialOffer: 1 }`, `{ status: 1, trackInventory: 1, stockQuantity: 1 }`, `{ status: 1, ratingAverage: -1 }`, Text index (`name`, `author`, `description`, `sku`, `subcategory`) |
| **`Cart`** | `{ user: 1 }` (**unique**), `{ updatedAt: 1 }` |
| **`Wishlist`** | `{ user: 1 }` (**unique**), `{ 'items.product': 1 }` |
| **`Order`** | `{ orderNumber: 1 }` (**unique**), `{ user: 1, createdAt: -1 }`, `{ status: 1, createdAt: -1 }`, `{ 'payment.status': 1, createdAt: -1 }`, `{ 'shippingAddress.phone': 1 }`, `{ 'coupon.couponId': 1, user: 1, status: 1 }`, `{ createdAt: -1 }` |
| **`Review`** | `{ product: 1, user: 1 }` (**unique compound**), `{ product: 1, status: 1, createdAt: -1 }`, `{ user: 1, createdAt: -1 }` |
| **`Coupon`** | `{ code: 1 }` (**unique**), `{ isActive: 1, startsAt: 1, expiresAt: 1 }` |
| **`StoreSetting`** | `{ key: 1 }` (**unique singleton**) |

---

## 4. Validation Rules & Security Guarantees

* **Timestamps:** Enabled (`timestamps: true`) on all 10 schemas.
* **Email & Phone Normalization:** Emails are trimmed and lowercased; Egyptian phone numbers are normalized (`+20`/`0020`/spaces/hyphens stripped → `01XXXXXXXXX`) and validated against `/^01[0125][0-9]{8}$/`. Phone is required for `customer` accounts and optional for admins.
* **Password Security:** `User.password` is hashed via `bcryptjs` (12 salt rounds) in a `pre('save')` hook when modified, marked `select: false`, and stripped in `toJSON` / `toObject` transforms alongside `passwordReset.codeHash`.
* **Invitation Code Security:** `AdminInvitation.codeHash` enforces a 64-char lowercase hex SHA-256/HMAC digest (`/^[a-f0-9]{64}$/`), rejects plain text, is marked `select: false`, is stripped in `toJSON` / `toObject`, and restricts `assignedRole` to `['admin']`.
* **Canonical EGP Pricing:** `Product.price` (base EGP) and `Product.discountPrice` (sale EGP, strictly `< price`) use 2-decimal currency rounding. Derived read-only virtuals `effectivePrice`, `discountPercentage`, `isLowStock`, and `isInStock` are exposed.
* **Inventory & Printing Services:** Negative `stockQuantity` is rejected (`min: 0`, integer). `Product` with `productType: 'service'` automatically forces `trackInventory = false`. `Order` includes `inventoryDeducted`, `inventoryRestored`, and `inventoryRestoredAt` for idempotent single-restore cancellation.
* **Order & Payment Lifecycle Separation:** `Order.status` (`pending`, `confirmed`, `processing`, `shipped`, `delivered`, `cancelled`) is separate from `Order.payment.status` (`pending`, `pending_verification`, `paid`, `failed`, `refunded`). `instapay` defaults `payment.status` to `'pending_verification'`; `cash_on_delivery` defaults `payment.status` to `'pending'`.
* **Singleton Settings & COD Default:** `StoreSetting.key` is immutable and enum-restricted to `'default'`; `cashOnDeliveryEnabled` defaults to `false`.
* **No Business Logic in Models:** Models strictly contain schema definitions, validators, indexes, read-only virtuals, and data-integrity/hashing hooks.

---

## 5. Seed Commands

All seed scripts live in `backend/src/seeds/` and are idempotent (`$setOnInsert` upserts) so repeated runs never create duplicates and never overwrite admin customizations.

| Command (run from `backend/`) | Script | Purpose |
| :--- | :--- | :--- |
| `npm run seed` | `src/seeds/seedAll.js` | Runs both Categories seed and Store Settings seed. **Does NOT create any Admin/Super Admin.** |
| `npm run seed:categories` | `src/seeds/seedCategories.js` | Seeds the 10 canonical main categories (with legacy aliases, 8 book subcategories under `books_educational`, and `isServiceCategory: true` on `printing_services`). |
| `npm run seed:settings` | `src/seeds/seedStoreSettings.js` | Seeds the singleton `StoreSetting` document with all 27 Egyptian governorates, `defaultFee: 45`, `freeShippingThreshold: 500`, InstaPay defaults, and `cashOnDeliveryEnabled: false`. |
| `npm run verify:models` | `src/seeds/verifyModels.js` | Runs the automated model, schema, index, bootstrap, and (when DB is online) live seed idempotency verification suite. |

---

## 6. Super Admin Bootstrap Instructions (Secure Execution)

The bootstrap script (`src/seeds/bootstrapSuperAdmin.js`) **never** hardcodes credentials and **refuses** to overwrite an existing `super_admin` or conflicting email account.

### Required Environment Variables
* `SUPER_ADMIN_FULL_NAME` (min 3 characters)
* `SUPER_ADMIN_EMAIL` (valid email address)
* `SUPER_ADMIN_PASSWORD` (min 10 characters; hashed with bcrypt before storage)

### Optional Environment Variables
* `SUPER_ADMIN_DEPARTMENT` (defaults to `'الإدارة العامة للمتجر'`)
* `SUPER_ADMIN_PHONE` (validated Egyptian mobile number if supplied)

### Safe Execution (Windows PowerShell — Session-Only Env Vars)
```powershell
cd backend
$env:SUPER_ADMIN_FULL_NAME="أ. ريهام أحمد"
$env:SUPER_ADMIN_EMAIL="superadmin@rehamstore.com"
$env:SUPER_ADMIN_PASSWORD="<STRONG_UNIQUE_PASSWORD_10+_CHARS>"
npm run bootstrap:super-admin

# Clear sensitive environment variables immediately after execution
Remove-Item Env:SUPER_ADMIN_FULL_NAME, Env:SUPER_ADMIN_EMAIL, Env:SUPER_ADMIN_PASSWORD
```

### Safe Execution (Bash / Linux / macOS)
```bash
cd backend
SUPER_ADMIN_FULL_NAME="أ. ريهام أحمد" \
SUPER_ADMIN_EMAIL="superadmin@rehamstore.com" \
SUPER_ADMIN_PASSWORD="<STRONG_UNIQUE_PASSWORD_10+_CHARS>" \
npm run bootstrap:super-admin
```

---

## 7. Honest Verification & Test Results

Executed on `2026-11-18` using Node.js `v24.18.0`:

### Automated Verification Suite (`npm run verify:models`)
* **Passed:** `11 / 11` schema, model, validation, index, reference, and bootstrap security checks.
* **Failed:** `0`
* **Skipped:** `1` (Live MongoDB seed idempotency & DB integration tests).

| # | Check | Result |
| :-: | :--- | :---: |
| 1 | All 10 models imported and registered with zero duplicates | ✅ PASS |
| 2 | All 10 schemas have timestamps enabled and valid `ObjectId` references | ✅ PASS |
| 3 | `User` schema: email/phone normalization, role enum, `password` `select: false` & bcrypt hash | ✅ PASS |
| 4 | `AdminInvitation` schema: SHA-256 hash enforcement, blocks plaintext & `super_admin` role | ✅ PASS |
| 5 | `Category` schema: validates all 10 canonical seed categories, aliases & `printing_services` flag | ✅ PASS |
| 6 | `Product` schema: EGP pricing (`discountPrice < price`), non-negative stock & service `trackInventory=false` | ✅ PASS |
| 7 | `Cart` & `Wishlist` schemas: duplicate product prevention & quantity >= 1 | ✅ PASS |
| 8 | `Order` schema: snapshots, `order.status` vs `payment.status`, InstaPay/COD defaults & stock guards | ✅ PASS |
| 9 | `Review`, `Coupon` & `StoreSetting` schemas: moderation, percentage cap, singleton & COD disabled | ✅ PASS |
| 10 | All critical unique, partial-unique, compound & text indexes defined | ✅ PASS |
| 11 | Super Admin bootstrap rejects missing/weak env credentials with zero hardcoded defaults | ✅ PASS |
| 12 | Live MongoDB seed idempotency & DB index creation | ⚠️ **SKIPPED** (No reachable `mongod` instance on `127.0.0.1:27017`) |

### Additional CLI Tests
* `npm run bootstrap:super-admin` (without env vars): Exited cleanly with code `1` and validation error listing missing required environment variables before attempting DB connection.
* `npm run seed` (without live MongoDB): Connected attempt timed out cleanly and aborted with `[Seed:All] Aborted: Could not connect to MongoDB.` (exit code `1`).

---

## 8. Remaining Issues / Prerequisites Before Phase 4

1. **Live MongoDB Instance Needed:** Local port `27017` currently has a non-MongoDB system Node process listening on it that immediately closes MongoDB wire-protocol connections (`connection <monitor> to 127.0.0.1:27017 closed`), and no `mongod` service or Docker daemon is installed locally. Before Phase 4 end-to-end API testing:
   * Either install/start a real local MongoDB Community Server (on port `27017` after clearing the port conflict, or on an alternate port like `27018`), **OR**
   * Configure a **MongoDB Atlas** connection string in `backend/.env` (`MONGODB_URI`).
   * Once connected, run `npm run verify:models` and `npm run seed` to verify live index creation and seed idempotency against MongoDB.
2. **Audit Warning Note:** `npm install bcryptjs` reported existing transitive audit advisories in dev/swagger tooling (`npm audit`); none block Phase 3, and dependency updates can be reviewed during hardening.
