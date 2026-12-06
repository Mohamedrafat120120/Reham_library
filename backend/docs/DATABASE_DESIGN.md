# Finalized Database Design & Data Modeling — Reham Bookstore Unified Backend

**Phase:** 2 — Database Design & Data Modeling (**FINALIZED — DESIGN ONLY**)  
**Status:** Approved & Ready for Phase 3 (Mongoose Models & Seeding Implementation)  
**Database Engine:** MongoDB  
**ODM:** Mongoose (`^8.10.0`)  
**Scope:** Single MongoDB database (`reham_bookstore`) serving both:
1. **Customer Storefront** (`reham_store`, Port `5173`)
2. **Admin Dashboard** (`admin panel ريهام`, Port `5174`)

**Currency Standard:** All monetary values across all collections are stored consistently in **EGP (Egyptian Pounds)** as non-negative `Number` values (rounded to at most 2 decimal places).

---

## Table of Contents

1. [Approved Architectural Decisions & Conflict Resolutions](#1-approved-architectural-decisions--conflict-resolutions)
2. [Final Collection Architecture & Scope](#2-final-collection-architecture--scope)
3. [Entity-Relationship Diagram (ERD)](#3-entity-relationship-diagram-erd)
4. [Canonical Category Taxonomy (10 Main Categories)](#4-canonical-category-taxonomy-10-main-categories)
5. [Detailed Collection Schemas](#5-detailed-collection-schemas)
   - [5.1 User (`users`)](#51-user-users)
   - [5.2 AdminInvitation (`admin_invitations`)](#52-admininvitation-admin_invitations)
   - [5.3 Category (`categories`)](#53-category-categories)
   - [5.4 Product (`products`)](#54-product-products)
   - [5.5 Cart (`carts`)](#55-cart-carts)
   - [5.6 Wishlist (`wishlists`)](#56-wishlist-wishlists)
   - [5.7 Order (`orders`)](#57-order-orders)
   - [5.8 Review (`reviews`)](#58-review-reviews)
   - [5.9 Coupon (`coupons`)](#59-coupon-coupons)
   - [5.10 StoreSetting (`store_settings`)](#510-storesetting-store_settings)
   - [5.11 RevokedToken (`revoked_tokens`)](#511-revokedtoken-revoked_tokens)
6. [API Serialization & Frontend Compatibility Adapters](#6-api-serialization--frontend-compatibility-adapters)
7. [Relationships Analysis: References vs. Embedded Documents](#7-relationships-analysis-references-vs-embedded-documents)
8. [Business Logic, Concurrency & Security Rules](#8-business-logic-concurrency--security-rules)

---

## 1. Approved Architectural Decisions & Conflict Resolutions

Every architectural conflict discovered during the Store (`reham_store`) and Admin (`admin panel ريهام`) frontend inspection has been resolved and approved as follows:

| # | Area | Previous Conflict / Question | Approved Final Decision |
| :-: | :--- | :--- | :--- |
| 1 | **Users & Roles** | Store (`customer`) vs Admin (`admin`, `super_admin`) auth separation | **One unified `User` collection** supporting `customer`, `admin`, and `super_admin`. Public registration strictly hardcodes `role: 'customer'`. `super_admin` accounts are created exclusively via a **secure bootstrap process** (CLI/env script), never via public registration. |
| 2 | **Admin Invitations** | Plaintext demo invite codes in frontend mock | **Separate `AdminInvitation` collection** storing invitation codes strictly as **cryptographic hashes (`codeHash`)**, never plain text. Supports `expiresAt`, `usageLimit`, `timesUsed`, `isActive`, and `assignedRole` (`'admin'`). |
| 3 | **Product Pricing** | Store used `price` (selling) + `oldPrice` (base); Admin used `price` (base) + `discountPrice` (selling `< price`) | **Canonical DB fields:** `{ price: Number, discountPrice: Number }` in EGP, where `price` = base/original price and `discountPrice` = discounted selling price (`< price`). API serializers/adapters translate seamlessly for both frontends with zero frontend changes required. |
| 4 | **Category Taxonomy** | Minor slug mismatches (`art_coloring` vs `art_supplies`, `ramadan_seasonal` vs `ramadan_decorations`) and standalone book genres in `booksData.js` | **10 canonical main categories** with consistent `slug`/`code` identifiers and alias resolution. Book genres (`programming`, `novels`, `self_development`, etc.) are structured as **subcategories of `books_educational`** (`Books & Educational Materials`). |
| 5 | **Orders & Payments** | Store used `pending_payment_verification` / `processing` / `shipped` / `delivered` (InstaPay only); Admin used `Pending` / `Confirmed` (InstaPay + COD sample) | **Separate `order.status`** (`pending`, `confirmed`, `processing`, `shipped`, `delivered`, `cancelled`) and **`payment.status`** (`pending`, `pending_verification`, `paid`, `failed`, `refunded`). Payment methods: `instapay` (default `payment.status: 'pending_verification'`) and `cash_on_delivery` (default `payment.status: 'pending'`, **disabled by default** via `StoreSetting.cashOnDeliveryEnabled: false`). |
| 6 | **Product Images** | URL strings vs structured media objects | **Version 1:** `images: [String]` (array of URL strings) for direct compatibility with both frontends, with a documented non-breaking extension path for future Cloudinary integration. |
| 7 | **Reviews** | Instant publish vs admin moderation | Default `status: 'approved'` (preserves Store UX), with full Admin moderation states (`approved`, `pending`, `hidden`, `rejected`) and a **unique compound index `{ product: 1, user: 1 }`** enforcing one review per customer per product. |
| 8 | **Inventory & Printing** | Separate collections vs unified catalog | **No separate `Inventory` or `PrintJob` collections in v1.** Inventory lives on `Product` with atomic updates and **idempotent single-restore cancellation guards** on `Order`. Printing services use `Category.isServiceCategory = true` and `Product.productType = 'service'` (`trackInventory: false`). |

---

## 2. Final Collection Architecture & Scope

### Approved Collections (10 Total)

| # | Model Name | Collection Name | Primary Responsibility |
| :-: | :--- | :--- | :--- |
| 1 | **`User`** | `users` | Unified accounts (`customer`, `admin`, `super_admin`), credentials, OTP reset, and profile data. |
| 2 | **`AdminInvitation`** | `admin_invitations` | Hashed, expiring, usage-capped admin invitation records for authorized admin onboarding. |
| 3 | **`Category`** | `categories` | The 10 canonical main categories, embedded subcategories, aliases, UI theme metadata, and service flags. |
| 4 | **`Product`** | `products` | Unified catalog for books, stationery, supplies, gifts/seasonal items, and printing services with inventory tracking. |
| 5 | **`Cart`** | `carts` | Persistent per-customer shopping cart (`1:1` with `User`) with live product refs and applied coupon ref. |
| 6 | **`Wishlist`** | `wishlists` | Persistent per-customer saved products (`1:1` with `User`). |
| 7 | **`Order`** | `orders` | Immutable purchase records with product/price snapshots, shipping details, payment tracking, status history, and stock-restoration guards. |
| 8 | **`Review`** | `reviews` | Customer ratings (1–5) and reviews per product with moderation support and rating rollups to `Product`. |
| 9 | **`Coupon`** | `coupons` | Promotional discount codes (`percentage` / `fixed` EGP) with date windows, spend thresholds, and usage limits. |
| 10 | **`StoreSetting`** | `store_settings` | Singleton configuration for store identity, WhatsApp/contact info, InstaPay, COD toggle, 27 governorate shipping rates, and special offer banner. |
| 11 | **`RevokedToken`** | `revoked_tokens` | Server-side revoked JWT token hashes (`tokenHash` SHA-256) upon user logout with automated MongoDB TTL index purging (`expires: 0`). |

### Intentionally Excluded Collections (Version 1)
* **No separate `Inventory` / `InventoryLog` collection:** Stock is tracked atomically inside `Product` (`stockQuantity`, `lowStockThreshold`, `trackInventory`) and guarded against negative values and double-restoration via `Order.inventoryDeducted` / `Order.inventoryRestored`.
* **No separate `PrintJob` / `PrintingService` collection:** Printing services are modeled via `Category.isServiceCategory = true` and `Product.productType = 'service'` (`trackInventory: false`).
* **No separate `Subcategory` collection:** Subcategories are embedded as `[String]` inside `Category`, matching both frontends.

---

## 3. Entity-Relationship Diagram (ERD)

```mermaid
erDiagram
    USER ||--o| CART : "owns (1:1)"
    USER ||--o| WISHLIST : "owns (1:1)"
    USER ||--o{ ORDER : "places (1:N)"
    USER ||--o{ REVIEW : "writes (1:N)"
    USER ||--o{ ADMIN_INVITATION : "creates (admin 1:N)"
    ADMIN_INVITATION ||--o{ USER : "onboards (0:N)"
    USER ||--o{ COUPON : "creates (admin 1:N)"
    USER ||--o{ STORE_SETTING : "updates (admin 1:N)"

    CATEGORY ||--o{ PRODUCT : "contains (1:N)"

    PRODUCT ||--o{ REVIEW : "receives (1:N)"
    CART }o--o{ PRODUCT : "references in items"
    WISHLIST }o--o{ PRODUCT : "references in items"
    ORDER }o--o{ PRODUCT : "snapshots in items"

    COUPON ||--o{ CART : "applied to (0:N)"
    COUPON ||--o{ ORDER : "snapshotted in (0:N)"

    USER {
        ObjectId _id PK
        string fullName
        string email UK
        string phone UK
        string password "bcrypt hash, select:false"
        string role "customer | admin | super_admin"
        string department
        ObjectId invitation FK
        boolean isActive
        date lastLoginAt
        date passwordChangedAt
    }

    ADMIN_INVITATION {
        ObjectId _id PK
        string codeHash UK "SHA-256 / HMAC hash only"
        string label
        string assignedRole "admin"
        string department
        number usageLimit
        number timesUsed
        date expiresAt
        boolean isActive
        ObjectId createdBy FK
    }

    CATEGORY {
        ObjectId _id PK
        string code UK "e.g. pens_writing"
        string slug UK "e.g. pens-writing"
        string[] aliases "compatibility IDs"
        string name
        string shortName
        string nameEn
        string description
        string image
        string icon
        string[] subcategories
        string group
        boolean featured
        boolean isServiceCategory
        boolean isActive
    }

    PRODUCT {
        ObjectId _id PK
        string name
        string slug UK
        string sku UK
        string productType "book | stationery | supply | gift | service"
        string description
        string[] images "URL strings (v1)"
        number price "EGP base price"
        number discountPrice "EGP sale price (< price)"
        ObjectId category FK
        string subcategory
        number stockQuantity "min 0"
        number lowStockThreshold "default 5"
        boolean trackInventory "false for service"
        string status "active | draft | out_of_stock | archived"
        string author
        object specifications
        number ratingAverage
        number reviewsCount
        number soldCount
        boolean isFeatured
        boolean isBestSeller
        boolean isNewArrival
        boolean isSpecialOffer
    }

    CART {
        ObjectId _id PK
        ObjectId user UK, FK
        object[] items "embedded { product FK, quantity }"
        ObjectId appliedCoupon FK
    }

    WISHLIST {
        ObjectId _id PK
        ObjectId user UK, FK
        object[] items "embedded { product FK, addedAt }"
    }

    ORDER {
        ObjectId _id PK
        string orderNumber UK
        ObjectId user FK
        object[] items "immutable product & price snapshots"
        object shippingAddress "embedded"
        object pricing "embedded EGP breakdown"
        object coupon "embedded snapshot"
        object payment "method + status + verification"
        string status "pending | confirmed | processing | shipped | delivered | cancelled"
        boolean inventoryDeducted
        boolean inventoryRestored
        date inventoryRestoredAt
        object[] statusHistory "embedded audit log"
    }

    REVIEW {
        ObjectId _id PK
        ObjectId product FK
        ObjectId user FK
        number rating "1..5"
        string comment
        boolean isVerifiedPurchase
        string status "approved | pending | hidden | rejected"
    }

    COUPON {
        ObjectId _id PK
        string code UK
        string discountType "percentage | fixed"
        number discountValue
        number maxDiscountAmount "EGP"
        number minOrderAmount "EGP"
        number usageLimit
        number usedCount
        number perUserLimit
        date startsAt
        date expiresAt
        boolean isActive
        ObjectId createdBy FK
    }

    STORE_SETTING {
        ObjectId _id PK
        string key UK "singleton: default"
        string storeName
        object contact "embedded"
        object instaPay "embedded"
        boolean cashOnDeliveryEnabled "default false"
        object shipping "embedded + 27 governorateRates"
        object socialLinks "embedded"
        object specialOfferBanner "embedded"
        ObjectId updatedBy FK
    }
```

---

## 4. Canonical Category Taxonomy (10 Main Categories)

To guarantee consistent category IDs across both `reham_store` and `admin panel ريهام` without requiring frontend edits, the database seeds and enforces the following **10 canonical main categories**:

| # | Canonical `code` | Canonical `slug` | Legacy `aliases` | Arabic `name` | English `nameEn` | `group` | `isServiceCategory` |
| :-: | :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| 1 | `pens_writing` | `pens-writing` | `[]` | أقلام وأدوات الكتابة | Pens & Writing Tools | `school_office` | `false` |
| 2 | `notebooks_paper` | `notebooks-paper` | `[]` | كشاكيل وكراسات وأوراق | Notebooks & Paper | `art_paper` | `false` |
| 3 | `school_supplies` | `school-supplies` | `[]` | أدوات ومستلزمات مدرسية | School Supplies | `school_office` | `false` |
| 4 | `bags_cases` | `bags-cases` | `[]` | شنط ومقالم مدرسية | Bags & Pencil Cases | `school_office` | `false` |
| 5 | `art_coloring` | `art-coloring` | `['art_supplies', 'art-supplies']` | أدوات الفنون والتلوين | Art & Coloring Supplies | `art_paper` | `false` |
| 6 | `office_supplies` | `office-supplies` | `[]` | أدوات ومستلزمات مكتبية | Office Supplies | `school_office` | `false` |
| 7 | `printing_services` | `printing-services` | `[]` | خدمات الطباعة والتصوير | Printing & Photocopying | `services_books` | **`true`** |
| 8 | `party_supplies` | `party-supplies` | `[]` | مستلزمات أعياد الميلاد والحفلات | Birthday & Party Supplies | `seasonal_parties` | `false` |
| 9 | `ramadan_seasonal` | `ramadan-seasonal` | `['ramadan_decorations', 'ramadan-decorations']` | زينة وفوانيس رمضان والمواسم | Ramadan & Seasonal Decorations | `seasonal_parties` | `false` |
| 10 | `books_educational` | `books-educational` | `[]` | الكتب والمناهج التعليمية | Books & Educational Materials | `services_books` | `false` |

### Book Genres as Subcategories of `books_educational`
All book genres present in `reham_store/src/data/booksData.js` are stored as **`subcategories`** inside `books_educational` (and assigned to `Product.subcategory` with `Product.category = books_educational._id` and `Product.productType = 'book'`):
* `البرمجة` *(Programming)*
* `التنمية البشرية` *(Self-Development)*
* `الروايات` *(Novels)*
* `الأدب` *(Literature)*
* `الكتب الدينية` *(Religious)*
* `اللغات` *(Languages)*
* `كتب الأطفال` *(Kids)*
* `المناهج الدراسية والكتب الخارجية` *(Curricula & Study Guides)*

> **Lookup Compatibility:** Category lookup endpoints resolve identifiers by matching `_id`, `code`, `slug`, or `aliases`, ensuring both Store (`art_coloring`, `ramadan_seasonal`) and Admin (`art_supplies`, `ramadan_decorations`) queries always hit the exact same canonical category document.

---

## 5. Detailed Collection Schemas

> **Convention:** Every collection enables Mongoose `{ timestamps: true }` (`createdAt`, `updatedAt`).

---

### 5.1 User (`users`)

Unified account model for Customers, Admins, and Super Admins.

#### Fields

| Field | Type | Required | Default | Validation / Constraints | Notes |
| :--- | :--- | :---: | :--- | :--- | :--- |
| `fullName` | `String` | Yes | — | `trim: true`, `minlength: 3`, `maxlength: 100` | Matches Store & Admin forms. |
| `email` | `String` | Yes | — | `trim: true`, `lowercase: true`, RFC-compliant email regex, **unique** | Normalized before validation/save. Enforces global uniqueness across customers & admins. |
| `phone` | `String` | Conditional | `undefined` | Required when `role === 'customer'`. Normalized by stripping spaces/hyphens/`+20` prefix; validated against Egyptian mobile regex `/^01[0125][0-9]{8}$/`. **Unique + Sparse** | Enables customer login via `emailOrPhone`. Optional for admins. |
| `password` | `String` | Yes | — | `minlength: 6` (pre-hash), `select: false` | Hashed via `bcryptjs` (salt rounds `>= 10`). Never exposed in responses. |
| `role` | `String` | Yes | `'customer'` | Enum: `['customer', 'admin', 'super_admin']` | Public `/auth/register` **always** forces `'customer'`. Admin role requires verified `AdminInvitation`. `super_admin` is created **only** via secure bootstrap script. |
| `department` | `String` | No | `null` | `trim: true`, `maxlength: 100` | Admin-only metadata (e.g., `'الإدارة العامة للمتجر'`). |
| `invitation` | `ObjectId` | No | `null` | Ref: `'AdminInvitation'` | References the invitation record used during admin onboarding (never stores plaintext invite code). |
| `isActive` | `Boolean` | Yes | `true` | — | Soft-disable accounts while preserving order/review referential integrity. |
| `lastLoginAt` | `Date` | No | `null` | — | Updated on successful authentication. |
| `passwordReset` | `Embedded Object` | No | `{}` | `{ codeHash: String (select: false), expiresAt: Date, attempts: Number (default 0, max 5) }` | Supports 6-digit OTP reset flow (`ForgotPasswordPage.jsx`) with hashed OTP & 15-min expiry. |
| `passwordChangedAt` | `Date` | No | `null` | — | Invalidates any JWT issued prior to password change/reset. |
| `defaultShippingAddress` | `Embedded Object` | No | `null` | `{ governorateId, governorateName, city, address, whatsapp }` | Optional saved shipping preference for returning customers. |
| `createdAt` / `updatedAt` | `Date` | Auto | Auto | Mongoose timestamps | — |

#### Indexes
* `{ email: 1 }` — **Unique**
* `{ phone: 1 }` — **Unique** with `partialFilterExpression: { phone: { $type: 'string' } }`
* `{ role: 1, isActive: 1 }` — Fast admin user queries and customer counts for dashboard metrics.

---

### 5.2 AdminInvitation (`admin_invitations`)

Secures admin account creation (`AdminRegisterPage.jsx`) without ever storing plaintext invitation codes.

#### Fields

| Field | Type | Required | Default | Validation / Constraints | Notes |
| :--- | :--- | :---: | :--- | :--- | :--- |
| `codeHash` | `String` | Yes | — | **Unique**, `select: false` (by default on listings), 64-char hex SHA-256 / HMAC-SHA256 digest of normalized uppercase invite code | **Never store plaintext invitation codes.** Incoming codes are uppercased, trimmed, hashed with server HMAC secret, and matched via indexed lookup. |
| `label` | `String` | No | `''` | `trim: true`, `maxlength: 100` | Safe human-readable description for admin management UI (e.g., `'Operations Team Q4 2026'`). |
| `assignedRole` | `String` | Yes | `'admin'` | Enum: `['admin']` | Strictly restricted to `'admin'`. `super_admin` accounts cannot be created through invitation registration and must use the secure server-side bootstrap process. |
| `department` | `String` | Yes | `'إدارة العمليات'` | `trim: true`, `maxlength: 100` | Assigned to the newly registered admin and returned on live `verify-invite`. |
| `usageLimit` | `Number` | Yes | `1` | Integer, `min: 1`, `max: 100` | Maximum number of admin registrations allowed with this code. |
| `timesUsed` | `Number` | Yes | `0` | Integer, `min: 0`, validated `<= usageLimit` | Incremented atomically (`$inc: { timesUsed: 1 }` guarded by `$expr: { $lt: ['$timesUsed', '$usageLimit'] }`). |
| `expiresAt` | `Date` | Yes | — | Must be strictly in the future on creation | Verified on both `verify-invite` and `register`. |
| `isActive` | `Boolean` | Yes | `true` | — | Allows immediate revocation by a `super_admin`. |
| `createdBy` | `ObjectId` | Yes | — | Ref: `'User'` (must be a `super_admin`) | Audit trail of which super admin issued the invitation. |
| `createdAt` / `updatedAt` | `Date` | Auto | Auto | Mongoose timestamps | — |

#### Indexes
* `{ codeHash: 1 }` — **Unique**
* `{ isActive: 1, expiresAt: 1 }` — Fast active invitation queries.

---

### 5.3 Category (`categories`)

Manages the 10 canonical main categories, embedded subcategories, and storefront/admin metadata.

#### Fields

| Field | Type | Required | Default | Validation / Constraints | Notes |
| :--- | :--- | :---: | :--- | :--- | :--- |
| `code` | `String` | Yes | — | `trim: true`, `lowercase: true`, regex `/^[a-z0-9_]+$/`, **unique** | Canonical snake_case identifier matching both frontends (e.g., `pens_writing`, `books_educational`). |
| `slug` | `String` | Yes | — | `trim: true`, `lowercase: true`, regex `/^[a-z0-9-]+$/`, **unique** | URL-friendly kebab-case slug (e.g., `pens-writing`, `books-educational`). |
| `aliases` | `[String]` | Yes | `[]` | Array of lowercase trimmed strings | Preserves compatibility with legacy IDs (`art_supplies`, `ramadan_decorations`). |
| `name` | `String` | Yes | — | `trim: true`, `minlength: 2`, `maxlength: 100` | Arabic display name. |
| `shortName` | `String` | No | `''` | `trim: true`, `maxlength: 60` | Compact Arabic label for Store navigation chips. |
| `nameEn` | `String` | Yes | — | `trim: true`, `minlength: 2`, `maxlength: 100` | English display name (required in `CategoryFormModal.jsx`). |
| `description` | `String` | No | `''` | `trim: true`, `maxlength: 500` | Category summary. |
| `image` | `String` | No | `''` | Valid HTTP(S) URL or relative asset path | Category banner/thumbnail image. |
| `icon` | `String` | No | `'BookOpen'` | `trim: true`, `maxlength: 50` | Lucide icon name. |
| `subcategories` | `[String]` | Yes | `[]` | Array of unique trimmed non-empty strings | Includes book genres under `books_educational`. |
| `group` | `String` | Yes | `'school_office'` | Enum: `['school_office', 'art_paper', 'services_books', 'seasonal_parties']` | Matches `CATEGORY_GROUPS` in Store. |
| `badge` | `String` | No | `''` | `trim: true`, `maxlength: 60` | Storefront badge label. |
| `uiTheme` | `Embedded Object` | No | `{}` | `{ color, bgColor, textColor, borderColor }` | Tailwind theme classes for Store category cards. |
| `featured` | `Boolean` | Yes | `false` | — | Controls home page `CategoriesSection`. |
| `isServiceCategory` | `Boolean` | Yes | `false` | — | `true` for `printing_services` (displays `'خدمة فورية'`). |
| `displayOrder` | `Number` | Yes | `0` | Integer, `min: 0` | Explicit ordering in menus and grids. |
| `isActive` | `Boolean` | Yes | `true` | — | Soft-hide without breaking linked products. |
| `createdAt` / `updatedAt` | `Date` | Auto | Auto | Mongoose timestamps | — |

#### Indexes
* `{ code: 1 }` — **Unique**
* `{ slug: 1 }` — **Unique**
* `{ aliases: 1 }` — Multikey index for fast compatibility lookups.
* `{ isActive: 1, featured: 1, displayOrder: 1 }` — Storefront category listing.
* Text index on `{ name: 'text', nameEn: 'text', description: 'text', subcategories: 'text' }` — Admin search.

---

### 5.4 Product (`products`)

Unified catalog model covering books, stationery, school/office supplies, gifts/seasonal items, and printing services.

#### Fields

| Field | Type | Required | Default | Validation / Constraints | Notes |
| :--- | :--- | :---: | :--- | :--- | :--- |
| `name` | `String` | Yes | — | `trim: true`, `minlength: 2`, `maxlength: 200` | Canonical product/book title. |
| `slug` | `String` | Yes | — | `trim: true`, `lowercase: true`, **unique** | URL-safe unique identifier. |
| `sku` | `String` | No | `undefined` | `trim: true`, `uppercase: true`, `maxlength: 50`, **unique + sparse** | Stock Keeping Unit (e.g., `RHM-PEN-001`). |
| `productType` | `String` | Yes | `'stationery'` | Enum: `['book', 'stationery', 'supply', 'gift', 'service']` | `'service'` used for printing services (`trackInventory: false`). |
| `description` | `String` | No | `''` | `trim: true`, `maxlength: 3000` | Full description. |
| `images` | `[String]` | Yes | `[]` | Array of valid URL strings; min 1 required when `status === 'active'`; max 10 | **v1 Format:** URL string array (`images[0]` = primary cover). Extensible for Cloudinary (see below). |
| `price` | `Number` | Yes | — | `min: 0` (EGP); must be `> 0` when `status === 'active'` | **Canonical original/base price in EGP.** |
| `discountPrice` | `Number` | No | `null` | `min: 0` (EGP); custom validator: if non-null, MUST be strictly `< price` | **Canonical discounted selling price in EGP.** |
| `category` | `ObjectId` | Yes | — | Ref: `'Category'` | Primary category reference. |
| `subcategory` | `String` | No | `''` | `trim: true`, `maxlength: 100` | Validated against `Category.subcategories` when provided (includes book genres under `books_educational`). |
| `stockQuantity` | `Number` | Yes | `0` | Integer, `min: 0` | **Never negative.** Managed via atomic updates. |
| `lowStockThreshold` | `Number` | Yes | `5` | Integer, `min: 0` | Matches Admin dashboard metric (`stockQuantity <= 5`). |
| `trackInventory` | `Boolean` | Yes | `true` | Automatically forced to `false` when `productType === 'service'` | Printing services bypass stock checks and deductions. |
| `status` | `String` | Yes | `'active'` | Enum: `['active', 'draft', 'out_of_stock', 'archived']` | Matches Admin filter tabs. Auto-syncs `'out_of_stock'` when `trackInventory && stockQuantity === 0`. |
| `author` | `String` | No | `''` | `trim: true`, `maxlength: 150` | Populated for books; indexed for Store search. |
| `specifications` | `Embedded Object` | No | `null` | `{ author, publisher, pages (Int, min 1), language, publishYear, coverType, isbn, edition, brand, dimensions, color, material }` | Powers `BookDetailsPage.jsx` specs table & optional stationery metadata. |
| `badge` | `String` | No | `''` | `trim: true`, `maxlength: 50` | Storefront highlight pill (e.g., `'الأكثر طلباً'`). |
| `isFeatured` | `Boolean` | Yes | `false` | — | Store Home featured section. |
| `isBestSeller` | `Boolean` | Yes | `false` | — | Store Home bestsellers & sort. |
| `isNewArrival` | `Boolean` | Yes | `false` | — | Store Home new arrivals & sort. |
| `isSpecialOffer` | `Boolean` | Yes | `false` | — | Store special offers showcase. |
| `ratingAverage` | `Number` | Yes | `0` | `min: 0`, `max: 5` (rounded to 2 decimals) | Denormalized average of `approved` reviews. |
| `reviewsCount` | `Number` | Yes | `0` | Integer, `min: 0` | Denormalized count of `approved` reviews. |
| `soldCount` | `Number` | Yes | `0` | Integer, `min: 0` | Incremented on confirmed orders. |
| `createdAt` / `updatedAt` | `Date` | Auto | Auto | Mongoose timestamps | — |

#### Future Cloudinary Extensibility (Non-Breaking)
For v1, `images` remains `[String]` so both existing frontends work unchanged. When Cloudinary upload is added in a future phase, an optional parallel field `media: [{ url: String, publicId: String, alt: String, width: Number, height: Number }]` can be added while keeping `images` synchronized (or derived via virtual/pre-save hook) so existing clients never break.

#### Virtual / Computed Fields
* `effectivePrice`: `discountPrice !== null && discountPrice < price ? discountPrice : price` (EGP)
* `discountPercentage`: `discountPrice !== null && price > 0 ? Math.round(((price - discountPrice) / price) * 100) : 0`
* `isLowStock`: `trackInventory && stockQuantity > 0 && stockQuantity <= lowStockThreshold`
* `isInStock`: `!trackInventory || stockQuantity > 0`

#### Indexes
* `{ slug: 1 }` — **Unique**
* `{ sku: 1 }` — **Unique** with `partialFilterExpression: { sku: { $type: 'string' } }`
* `{ category: 1, status: 1, subcategory: 1 }` — Store category + subcategory filtering.
* `{ status: 1, price: 1 }` & `{ status: 1, discountPrice: 1 }` — Price range filtering & sorting.
* `{ status: 1, isFeatured: 1 }`, `{ status: 1, isBestSeller: 1, reviewsCount: -1 }`, `{ status: 1, isNewArrival: 1, createdAt: -1 }`, `{ status: 1, isSpecialOffer: 1 }` — Storefront home sections.
* `{ status: 1, trackInventory: 1, stockQuantity: 1 }` — Admin low-stock/out-of-stock dashboard counts & Store `inStockOnly`.
* `{ status: 1, ratingAverage: -1 }` — Rating sort.
* Text index on `{ name: 'text', author: 'text', description: 'text', sku: 'text', subcategory: 'text' }` — Catalog & quick search.

---

### 5.5 Cart (`carts`)

Persistent per-customer shopping cart (`1:1` with `User`). Requires authentication.

#### Fields

| Field | Type | Required | Default | Validation / Constraints | Notes |
| :--- | :--- | :---: | :--- | :--- | :--- |
| `user` | `ObjectId` | Yes | — | Ref: `'User'`, **unique** | Strictly one cart per authenticated customer. |
| `items` | `[Embedded Object]` | Yes | `[]` | Array of `CartItem` (max 100 distinct items) | See subdocument below. |
| `appliedCoupon` | `ObjectId` | No | `null` | Ref: `'Coupon'` | Persists coupon applied in `CartPage` through `CheckoutPage`. |
| `createdAt` / `updatedAt` | `Date` | Auto | Auto | Mongoose timestamps | — |

#### Embedded Subdocument: `CartItem`
| Field | Type | Required | Default | Validation / Constraints |
| :--- | :--- | :---: | :--- | :--- |
| `product` | `ObjectId` | Yes | — | Ref: `'Product'` (unique within `items`) |
| `quantity` | `Number` | Yes | `1` | Integer, `min: 1`, `max: 100` (capped against live `Product.stockQuantity` when `trackInventory: true`) |
| `addedAt` | `Date` | Yes | `Date.now` | — |

> **Server-Side Pricing Rule:** Cart prices, discounts, and subtotals are **never stored** on `Cart` and are **always computed server-side** from live populated `Product` documents (`effectivePrice * quantity`).

#### Indexes
* `{ user: 1 }` — **Unique**
* `{ updatedAt: 1 }` — Supports abandoned-cart analytics.

---

### 5.6 Wishlist (`wishlists`)

Persistent per-customer wishlist (`1:1` with `User`). Requires authentication.

#### Fields

| Field | Type | Required | Default | Validation / Constraints | Notes |
| :--- | :--- | :---: | :--- | :--- | :--- |
| `user` | `ObjectId` | Yes | — | Ref: `'User'`, **unique** | Strictly one wishlist per customer. |
| `items` | `[Embedded Object]` | Yes | `[]` | Array of `{ product: ObjectId (Ref 'Product', required), addedAt: Date (default Date.now) }` | Unique `product` enforced per wishlist in service layer. |
| `createdAt` / `updatedAt` | `Date` | Auto | Auto | Mongoose timestamps | — |

#### Indexes
* `{ user: 1 }` — **Unique**
* `{ 'items.product': 1 }` — Fast membership lookup & product cleanup.

---

### 5.7 Order (`orders`)

Immutable transactional record preserving exact product details, EGP pricing snapshots, shipping info, payment status, status history, and idempotent stock restoration state.

#### Fields

| Field | Type | Required | Default | Validation / Constraints | Notes |
| :--- | :--- | :---: | :--- | :--- | :--- |
| `orderNumber` | `String` | Yes | — | `trim: true`, `uppercase: true`, **unique** | Server-generated human-readable ID (e.g., `RHM-2026-82914`). |
| `user` | `ObjectId` | Yes | — | Ref: `'User'` | Customer owner (enforces ownership checks on `/my-orders`). |
| `items` | `[Embedded Object]` | Yes | — | Non-empty array (`minlength: 1`) of `OrderItemSnapshot` | **Immutable snapshot** of products and EGP prices at purchase time. |
| `shippingAddress` | `Embedded Object` | Yes | — | See `ShippingAddress` below | Snapshot of customer delivery info from `CheckoutForm.jsx`. |
| `pricing` | `Embedded Object` | Yes | — | See `OrderPricing` below | **Strictly server-calculated** in EGP. |
| `coupon` | `Embedded Object` | No | `null` | `{ couponId (Ref 'Coupon'), code, discountType, discountValue, discountAmount }` | Immutable snapshot of applied promotion. |
| `payment` | `Embedded Object` | Yes | — | See `OrderPayment` below | Separated payment method & verification lifecycle. |
| `status` | `String` | Yes | `'pending'` | Enum: `['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled']` | Order fulfillment lifecycle. |
| `inventoryDeducted` | `Boolean` | Yes | `false` | — | Set `true` when physical product stock is atomically deducted on order creation. |
| `inventoryRestored` | `Boolean` | Yes | `false` | — | **Idempotency guard:** Atomically flipped `false -> true` on cancellation so stock is restored **at most once**. |
| `inventoryRestoredAt` | `Date` | No | `null` | — | Timestamp when stock restoration executed. |
| `statusHistory` | `[Embedded Object]` | Yes | `[{ status: 'pending', changedAt: Date.now }]` | `{ status, changedBy (Ref 'User'), note, changedAt }` | Immutable audit log of status changes. |
| `adminNotes` | `String` | No | `''` | `trim: true`, `maxlength: 1000` | Admin-only internal notes. |
| `confirmedAt` | `Date` | No | `null` | — | Set on transition to `'confirmed'`. |
| `deliveredAt` | `Date` | No | `null` | — | Set on transition to `'delivered'`. |
| `cancelledAt` | `Date` | No | `null` | — | Set on transition to `'cancelled'`. |
| `cancellationReason` | `String` | No | `''` | `trim: true`, `maxlength: 500` | Optional cancellation reason. |
| `createdAt` / `updatedAt` | `Date` | Auto | Auto | Mongoose timestamps | Maps to Store `createdAt` and Admin `orderDate`. |

#### Embedded Subdocument: `OrderItemSnapshot`
| Field | Type | Required | Validation / Constraints | Notes |
| :--- | :--- | :---: | :--- | :--- |
| `product` | `ObjectId` | Yes | Ref: `'Product'` | Traceability for verified-purchase checks & cancellation restocking. |
| `productType` | `String` | Yes | Enum: `['book', 'stationery', 'supply', 'gift', 'service']` | Determines whether stock should be restored on cancel (`trackInventorySnapshot`). |
| `trackInventorySnapshot` | `Boolean` | Yes | `true` (or `false` for services) | Preserves whether stock was deducted for this item. |
| `name` | `String` | Yes | `trim: true` | Product/book title snapshot. |
| `sku` | `String` | No | `trim: true` | SKU snapshot. |
| `image` | `String` | No | `''` | Primary cover URL snapshot. |
| `author` | `String` | No | `''` | Book author snapshot. |
| `categoryName` | `String` | No | `''` | Category display label snapshot. |
| `originalUnitPrice` | `Number` | Yes | `min: 0` (EGP) | Snapshot of `Product.price` at purchase time. |
| `unitPrice` | `Number` | Yes | `min: 0` (EGP) | Snapshot of `Product.effectivePrice` charged per unit. |
| `quantity` | `Number` | Yes | Integer, `min: 1` | Quantity purchased. |
| `lineTotal` | `Number` | Yes | `min: 0` (EGP) | `unitPrice * quantity` (server-calculated). |

#### Embedded Subdocument: `ShippingAddress`
| Field | Type | Required | Validation / Constraints |
| :--- | :--- | :---: | :--- |
| `fullName` | `String` | Yes | `trim: true`, `minlength: 3`, `maxlength: 100` |
| `phone` | `String` | Yes | Normalized Egyptian mobile regex `/^01[0125][0-9]{8}$/` |
| `whatsapp` | `String` | No | Normalized; defaults to `phone` if empty |
| `email` | `String` | No | Lowercase trimmed email captured from `User` |
| `governorateId` | `String` | Yes | Must match an active governorate in `StoreSetting.shipping.governorateRates` |
| `governorateName` | `String` | Yes | Arabic governorate label snapshot |
| `city` | `String` | Yes | `trim: true`, `minlength: 2`, `maxlength: 100` |
| `address` | `String` | Yes | `trim: true`, `minlength: 8`, `maxlength: 500` |
| `notes` | `String` | No | `trim: true`, `maxlength: 500` |

#### Embedded Subdocument: `OrderPricing`
| Field | Type | Required | Default | Validation / Constraints |
| :--- | :--- | :---: | :--- | :--- |
| `subtotal` | `Number` | Yes | — | `min: 0` (EGP — sum of `items.lineTotal`) |
| `discountAmount` | `Number` | Yes | `0` | `min: 0` (EGP — validated coupon discount, capped at `subtotal`) |
| `shippingFee` | `Number` | Yes | `0` | `min: 0` (EGP — looked up from `StoreSetting`, `0` if `subtotal >= freeShippingThreshold`) |
| `total` | `Number` | Yes | — | `min: 0` (EGP — `subtotal - discountAmount + shippingFee`) |
| `currency` | `String` | Yes | `'EGP'` | Enum: `['EGP']` |

#### Embedded Subdocument: `OrderPayment`
| Field | Type | Required | Default | Validation / Constraints | Notes |
| :--- | :--- | :---: | :--- | :--- | :--- |
| `method` | `String` | Yes | `'instapay'` | Enum: `['instapay', 'cash_on_delivery']` | `cash_on_delivery` rejected at checkout unless `StoreSetting.cashOnDeliveryEnabled === true`. |
| `status` | `String` | Yes | Conditional | Enum: `['pending', 'pending_verification', 'paid', 'failed', 'refunded']` | **Automatically initialized as `'pending_verification'` for `instapay` and `'pending'` for `cash_on_delivery`.** |
| `instaPayAccountUsed` | `String` | No | `''` | Snapshot of `StoreSetting.instaPay.username` | Recorded for `instapay` orders. |
| `referenceNumber` | `String` | No | `''` | `trim: true`, `maxlength: 100` | Optional InstaPay transaction reference. |
| `proofImageUrl` | `String` | No | `''` | Valid URL | Optional transfer screenshot URL. |
| `verifiedBy` | `ObjectId` | No | `null` | Ref: `'User'` (Admin) | Admin who confirmed payment receipt. |
| `verifiedAt` | `Date` | No | `null` | — | Timestamp of payment confirmation. |

#### Indexes
* `{ orderNumber: 1 }` — **Unique**
* `{ user: 1, createdAt: -1 }` — Customer order history (`/my-orders`).
* `{ status: 1, createdAt: -1 }` — Admin status filter tabs & dashboard metrics.
* `{ 'payment.status': 1, createdAt: -1 }` — Admin payment verification queue.
* `{ 'shippingAddress.phone': 1 }` — Admin order search by phone.
* `{ 'coupon.couponId': 1, user: 1, status: 1 }` — Fast per-user coupon limit checks (excluding cancelled orders if configured).
* `{ createdAt: -1 }` — Recent orders listing.

---

### 5.8 Review (`reviews`)

Authenticated customer reviews and star ratings (`BookDetailsPage.jsx`).

#### Fields

| Field | Type | Required | Default | Validation / Constraints | Notes |
| :--- | :--- | :---: | :--- | :--- | :--- |
| `product` | `ObjectId` | Yes | — | Ref: `'Product'` | Reviewed product/book. |
| `user` | `ObjectId` | Yes | — | Ref: `'User'` | Must be an authenticated customer. |
| `rating` | `Number` | Yes | — | Integer, `min: 1`, `max: 5` | Star rating. |
| `comment` | `String` | Yes | — | `trim: true`, `minlength: 3`, `maxlength: 1000` | Review body. |
| `isVerifiedPurchase` | `Boolean` | Yes | `false` | — | Set `true` server-side if `user` has a confirmed/delivered `Order` containing `product`. |
| `status` | `String` | Yes | `'approved'` | Enum: `['approved', 'pending', 'hidden', 'rejected']` | Defaults to `'approved'` for instant publishing; Admins can hide, reject, or moderate. |
| `moderatedBy` | `ObjectId` | No | `null` | Ref: `'User'` (Admin) | Audit trail when an admin changes moderation status. |
| `moderatedAt` | `Date` | No | `null` | — | Timestamp of last moderation action. |
| `createdAt` / `updatedAt` | `Date` | Auto | Auto | Mongoose timestamps | — |

#### Rating Aggregation Rule
Whenever a review is created, updated, deleted, or moderated (status transitions into/out of `'approved'`), an aggregation recalculates `Product.ratingAverage` and `Product.reviewsCount` strictly across reviews with `{ product, status: 'approved' }`.

#### Indexes
* `{ product: 1, user: 1 }` — **Unique Compound Index** (strictly enforces one review per customer per product).
* `{ product: 1, status: 1, createdAt: -1 }` — Fast storefront review listing and aggregation.
* `{ user: 1, createdAt: -1 }` — Customer's own reviews.

---

### 5.9 Coupon (`coupons`)

Discount codes and promotions (`CartPage.jsx`).

#### Fields

| Field | Type | Required | Default | Validation / Constraints | Notes |
| :--- | :--- | :---: | :--- | :--- | :--- |
| `code` | `String` | Yes | — | `trim: true`, `uppercase: true`, `minlength: 3`, `maxlength: 32`, regex `/^[A-Z0-9_-]+$/`, **unique** | e.g., `REHAM10`, `WELCOME`. |
| `description` | `String` | No | `''` | `trim: true`, `maxlength: 300` | Arabic/English promotion summary. |
| `discountType` | `String` | Yes | `'percentage'` | Enum: `['percentage', 'fixed']` | Percentage (`%`) or fixed `EGP`. |
| `discountValue` | `Number` | Yes | — | `min: 0.01`; if `discountType === 'percentage'`, validated `<= 100` | e.g., `10` (10%) or `50` (50 EGP). |
| `maxDiscountAmount` | `Number` | No | `null` | `min: 0` (EGP) | Optional EGP cap for percentage discounts. |
| `minOrderAmount` | `Number` | Yes | `0` | `min: 0` (EGP) | Minimum cart subtotal required. |
| `applicableCategories` | `[ObjectId]` | Yes | `[]` | Array of Ref: `'Category'` | Empty = applies to all categories. |
| `applicableProducts` | `[ObjectId]` | Yes | `[]` | Array of Ref: `'Product'` | Empty = applies to all products. |
| `usageLimit` | `Number` | No | `null` | Integer, `min: 1` (`null` = unlimited) | Global redemption cap. |
| `usedCount` | `Number` | Yes | `0` | Integer, `min: 0` | Atomically incremented on order creation with conditional guard (`usedCount < usageLimit`). |
| `perUserLimit` | `Number` | Yes | `1` | Integer, `min: 1` | Enforced via indexed query on `Order` (`{ user, 'coupon.couponId', status: { $ne: 'cancelled' } }`). |
| `startsAt` | `Date` | Yes | `Date.now` | — | Promotion start timestamp. |
| `expiresAt` | `Date` | Yes | — | Custom validator: strictly `> startsAt` | Promotion expiry timestamp. |
| `isActive` | `Boolean` | Yes | `true` | — | Instant admin toggle. |
| `createdBy` | `ObjectId` | No | `null` | Ref: `'User'` (Admin) | Creator audit reference. |
| `createdAt` / `updatedAt` | `Date` | Auto | Auto | Mongoose timestamps | — |

#### Indexes
* `{ code: 1 }` — **Unique**
* `{ isActive: 1, startsAt: 1, expiresAt: 1 }` — Active promotion lookups.

---

### 5.10 StoreSetting (`store_settings`)

Singleton store configuration replacing hardcoded `reham_store/src/config/storeConfig.js`.

#### Fields

| Field | Type | Required | Default | Validation / Constraints | Notes |
| :--- | :--- | :---: | :--- | :--- | :--- |
| `key` | `String` | Yes | `'default'` | **Unique**, `immutable: true`, enum: `['default']` | Guarantees singleton constraint in MongoDB. |
| `storeName` | `String` | Yes | `'مكتبة ريهام'` | `trim: true`, `maxlength: 100` | — |
| `storeEnglishName` | `String` | Yes | `'Reham Stationery'` | `trim: true`, `maxlength: 100` | — |
| `slogan` | `String` | No | `''` | `trim: true`, `maxlength: 200` | — |
| `description` | `String` | No | `''` | `trim: true`, `maxlength: 1000` | — |
| `contact` | `Embedded Object` | Yes | — | `{ whatsappNumber, displayWhatsappNumber, supportPhone, email, address, workingHours }` | Powers Navbar, Footer, `ContactPage.jsx`, and WhatsApp order confirmation links. |
| `instaPay` | `Embedded Object` | Yes | — | `{ enabled (Boolean, default true), username, accountHolderName, bankName, phone, instructions }` | Powers `InstaPayBox.jsx`, `CheckoutPage.jsx`, `OrderSuccessPage.jsx`. |
| `cashOnDeliveryEnabled` | `Boolean` | Yes | **`false`** | — | **Disabled by default.** Checkout rejects `cash_on_delivery` orders unless toggled `true` by an Admin. |
| `shipping` | `Embedded Object` | Yes | — | `{ defaultFee (45 EGP), freeShippingThreshold (500 EGP), estimatedDays, governorateRates: [{ id (required), name (required), fee (EGP, min 0), isActive (default true) }] }` | Holds all 27 Egyptian governorates from `storeConfig.js`. |
| `socialLinks` | `Embedded Object` | No | `{}` | `{ facebook, instagram, tiktok, telegram }` | Footer links. |
| `specialOfferBanner` | `Embedded Object` | No | `{}` | `{ isActive, badgeText, title, subtitle, discountLabel, endsAt, ctaLink }` | Powers `SpecialOfferBanner.jsx`. |
| `updatedBy` | `ObjectId` | No | `null` | Ref: `'User'` (Admin) | Last admin who modified settings. |
| `createdAt` / `updatedAt` | `Date` | Auto | Auto | Mongoose timestamps | — |

#### Indexes
* `{ key: 1 }` — **Unique**

---

### 5.11 RevokedToken (`revoked_tokens`)

Stores cryptographically hashed JWT signatures (`tokenHash` SHA-256) upon user logout to enforce immediate server-side revocation. Utilizes MongoDB's automated TTL index to purge expired tokens naturally.

#### Fields

| Field | Type | Required | Default | Validation / Constraints | Notes |
| :--- | :--- | :---: | :--- | :--- | :--- |
| `tokenHash` | `String` | Yes | — | **Unique**, `index: true` | SHA-256 hash of the revoked JWT string (never stores plaintext JWTs). |
| `expiresAt` | `Date` | Yes | — | **TTL Index (`expires: 0`)** | Extracted from the JWT `exp` claim; MongoDB auto-deletes expired records. |
| `createdAt` / `updatedAt` | `Date` | Auto | Auto | Mongoose timestamps | — |

#### Indexes
* `{ tokenHash: 1 }` — **Unique**
* `{ expiresAt: 1 }` — **TTL Index** (`expireAfterSeconds: 0`)

---

## 6. API Serialization & Frontend Compatibility Adapters

To preserve both existing frontends as **READ-ONLY** without unnecessary changes, the API layer will use clean response serializers/adapters over the canonical database schema:

### Product Serializer Mapping

| Canonical DB Field (`Product`) | Admin API Payload (`/api/v1/admin/products`) | Store API Payload (`/api/v1/products` & `/api/v1/books`) |
| :--- | :--- | :--- |
| `_id` / `slug` | `id: _id`, `slug` | `id: _id`, `slug` |
| `name` | `name` | `title: name`, `name` |
| `price` (base EGP) | `price` | `oldPrice: discountPrice ? price : null` |
| `discountPrice` (sale EGP) | `discountPrice` | `price: discountPrice ?? price` *(effective selling price)* |
| `images` (`[String]`) | `images`, `image: images[0]` | `cover: images[0]`, `gallery: images`, `images` |
| `stockQuantity` | `stockQuantity` | `stock: stockQuantity` |
| `category` (populated) | `categoryId: category.code`, `categoryName: category.name` | `categoryId: category.code`, `categoryName: category.name` |
| `ratingAverage` / `reviewsCount` | `ratingAverage`, `reviewsCount` | `rating: ratingAverage`, `reviewsCount` |

### Order Serializer Mapping

| Canonical DB Field (`Order`) | Admin API Payload | Store API Payload |
| :--- | :--- | :--- |
| `orderNumber` | `id: orderNumber`, `orderId: orderNumber`, `_id` | `orderId: orderNumber`, `_id` |
| `shippingAddress.*` | Top-level `customerName`, `phone`, `email`, `address`, `governorate`, `notes` + `shippingAddress` | Nested `customer: { fullName, phone, whatsapp, governorate, city, address, notes }`, `governorateName` |
| `pricing.*` | `totalPrice: pricing.total`, `pricing` | `subtotal`, `shippingFee`, `discountAmount`, `total` |
| `items[]` | `items: [{ productId, name, price: unitPrice, quantity, image }]` | `items: [{ id: product, title: name, author, price: unitPrice, cover: image, quantity }]` |
| `status` & `payment.status` | `status`, `paymentStatus: payment.status`, `paymentMethod` | `status`, `paymentStatus: payment.status`, `paymentMethod` |
| `createdAt` | `orderDate: createdAt`, `createdAt` | `createdAt` |

---

## 7. Relationships Analysis: References vs. Embedded Documents

| Relationship | Cardinality | Strategy | Design Rationale |
| :--- | :---: | :--- | :--- |
| **`Product -> Category`** | `N:1` | **Reference (`ObjectId`)** | Categories are independently managed in Admin and shared across many products; renaming or updating a category propagates immediately without bulk writes. |
| **`Category -> Subcategories`** | `1:N` (bounded) | **Embedded `[String]`** | Bounded list (~4–10 short labels per category) with no independent routes or metadata; directly mirrors both frontends. |
| **`Product -> Specifications`** | `1:1` | **Embedded Object** | Book/stationery attributes belong exclusively to one product and are always read together on the product detail page. |
| **`Cart -> User` & `Wishlist -> User`** | `1:1` | **Reference (`ObjectId`, unique)** | Keeps `User` documents lean for every authenticated request while isolating frequent cart/wishlist updates. |
| **`Cart.items` & `Wishlist.items -> Product`** | `1:N` | **Embedded items + `Product` `ObjectId` ref** | Single-document cart updates paired with live product references so displayed prices, discounts, and stock are never stale. |
| **`Order -> User`** | `N:1` | **Reference (`ObjectId`)** | Unbounded growth per customer over time; referencing prevents hitting MongoDB's 16MB document cap and supports paginated queries. |
| **`Order -> Items`** | `1:N` | **Embedded Snapshots (+ `Product` `ObjectId` ref)** | Preserves immutable product titles, images, and EGP prices at purchase time regardless of later catalog edits/deletions, while keeping `product` ref for verified-purchase checks and restocking. |
| **`Order -> ShippingAddress`, `Pricing`, `Payment`, `Coupon`, `StatusHistory`** | `1:1` / `1:N` (bounded) | **Embedded Documents** | Bound to a single order and must remain historically immutable even if shipping rates, coupons, or store settings later change. |
| **`Review -> Product` & `User`** | `N:1` | **Reference (`ObjectId`) + Denormalized Rollup** | Prevents unbounded array growth on `Product`; denormalized `ratingAverage` and `reviewsCount` enable fast catalog sorting without runtime `$avg` pipelines. |
| **`AdminInvitation -> User`** | `1:N` | **Reference (`ObjectId`)** | Preserves auditability (`User.invitation` + `AdminInvitation.createdBy`) without duplicating or exposing invitation codes. |
| **`Coupon -> Usage Tracking`** | `1:N` | **Atomic Counter + Indexed `Order` Query** | Prevents unbounded `usedBy` arrays inside `Coupon` while enforcing both global `usageLimit` and `perUserLimit` safely. |
| **`StoreSetting -> GovernorateRates`** | `1:27` (fixed) | **Embedded Array** | Egypt has exactly 27 governorates; embedding enables loading full store and shipping config in one fast, cacheable read. |

---

## 8. Business Logic, Concurrency & Security Rules

1. **Server-Side Financial Authority:**
   * Product prices, `discountPrice`, coupon discounts, governorate shipping fees (and free-shipping threshold), and final order totals are **always calculated and validated server-side** from `Product`, `Coupon`, and `StoreSetting`. Client-supplied prices or totals are ignored.
2. **Preventing Negative Inventory (Atomic Deduction):**
   * For every order item where `product.trackInventory === true`, stock deduction uses a conditional atomic update:
     `Product.findOneAndUpdate({ _id: item.product, status: 'active', stockQuantity: { $gte: item.quantity } }, { $inc: { stockQuantity: -item.quantity } })`.
   * If any item fails the guard (insufficient stock), previously deducted items in that checkout are rolled back (using MongoDB transactions when on a replica set, or compensating atomic rollbacks on standalone MongoDB).
   * If `stockQuantity` reaches `0` for a tracked product, `status` transitions to `'out_of_stock'`.
3. **Single-Restore Stock Idempotency on Cancellation:**
   * Cancelling an order executes an atomic transition guard:
     `Order.findOneAndUpdate({ _id: orderId, status: { $ne: 'cancelled' }, inventoryDeducted: true, inventoryRestored: false }, { $set: { status: 'cancelled', inventoryRestored: true, inventoryRestoredAt: now, cancelledAt: now } })`.
   * Stock (`$inc: { stockQuantity: +item.quantity }`) is restored **only if** that atomic update matched and flipped `inventoryRestored` from `false` to `true`, guaranteeing stock can **never** be restored twice even under concurrent cancellation requests.
4. **Safe Coupon Limit Enforcement:**
   * Before checkout completes, `Coupon` validates `isActive`, `startsAt <= now < expiresAt`, `subtotal >= minOrderAmount`, category/product eligibility, and `perUserLimit` (via `Order.countDocuments({ user, 'coupon.couponId': coupon._id, status: { $ne: 'cancelled' } })`).
   * Global `usageLimit` is enforced via atomic conditional increment:
     `Coupon.findOneAndUpdate({ _id: coupon._id, isActive: true, $or: [{ usageLimit: null }, { $expr: { $lt: ['$usedCount', '$usageLimit'] } }] }, { $inc: { usedCount: 1 } })`.
5. **Authentication, Role Isolation & Secure Bootstrap:**
   * **Email & Phone Normalization:** Emails are trimmed and lowercased; phone numbers are stripped of whitespace/hyphens and validated as 11-digit Egyptian mobile numbers (`/^01[0125][0-9]{8}$/`).
   * **No Self-Privilege Escalation:** Public customer signup ignores any role fields and hardcodes `role: 'customer'`.
   * **Hashed Admin Invitations:** Invitation codes are hashed using HMAC-SHA256 before storage and lookup; plaintext codes exist only once at creation time when shown to the issuing `super_admin`.
   * **Super Admin Bootstrap:** `super_admin` creation is performed exclusively via a dedicated CLI bootstrap script reading credentials from protected environment variables—never exposed via any public HTTP route.
   * **Strict Ownership & Role Authorization:** Customer routes scope all queries to `req.user._id`; Admin routes require `role` in `['admin', 'super_admin']`; Super Admin routes (invitations, admin management) require `role === 'super_admin'`.
