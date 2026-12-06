# Coupons & Promotions Management Specification

> **Module**: Phase 8 — Coupons & Promotions Management  
> **Status**: Completed & Verified  
> **Backend Base URI**: `/api/v1`  
> **Database**: MongoDB Atlas (`reham_bookstore`)  
> **Applications Supported**: Customer Storefront (`reham_store`) & Admin Dashboard (`admin panel ريهام`)

---

## 1. Architecture & File Structure

```
backend/src/modules/coupons/
  ├── coupon.model.js         # Canonical Mongoose Coupon Schema & Indexes
  ├── coupon.validation.js    # Create, Update, and Apply Coupon Payload Validators
  ├── coupon.service.js       # Shared Eligibility Engine, Discount Math & Admin CRUD
  ├── coupon.controller.js    # Admin & Customer Cart Coupon Controllers
  └── adminCoupon.routes.js   # Admin Routes (/api/v1/admin/coupons)
```

Customer cart coupon endpoints (`POST /api/v1/cart/coupon` and `DELETE /api/v1/cart/coupon`) are mounted directly inside `cart.routes.js`.

---

## 2. Discount Calculation & Eligibility Rules

All calculations run strictly on the backend in **EGP** (`roundCurrency`, 2 decimal places).

### Discount Types
1. **Percentage (`percentage`)**:
   - `rawDiscount = roundCurrency((eligibleSubtotal * discountValue) / 100)`
   - Capped at `maxDiscountAmount` (when configured) and never exceeds `eligibleSubtotal`.
2. **Fixed Amount (`fixed`)**:
   - `discountAmount = Math.min(discountValue, eligibleSubtotal)` (never exceeds `eligibleSubtotal`).

### Product & Category Restrictions
- If both `applicableProducts` and `applicableCategories` are empty: **all** active items in the cart are eligible.
- If either is non-empty: an active item is eligible if its `productId` is in `applicableProducts` **OR** its `categoryId` is in `applicableCategories`.
- Mixed eligible and ineligible carts discount **only** `eligibleSubtotal`. Shipping fees are never discounted by coupons.

### Minimum Order Amount (`minOrderAmount`)
- Checked against `cartSubtotal` (total of active items before shipping and discount).

### Validation Rejections
A coupon is rejected (`404` or `400`) without mutating the cart when:
- Code does not exist (`404`).
- `isActive === false`.
- `now < startsAt` (upcoming) or `now >= expiresAt` (expired).
- Global `usageLimit` is reached (`usedCount >= usageLimit`).
- Customer's personal `perUserLimit` is reached (verified via indexed `Order.countDocuments({ 'coupon.couponId': coupon._id, user: userId, status: { $ne: 'cancelled' } })`).
- `cartSubtotal < minOrderAmount`.
- No eligible items exist in the cart.

---

## 3. Cart & Checkout Transaction Integration

### Cart Integration (`POST /api/v1/cart/coupon`, `DELETE /api/v1/cart/coupon`)
- Applying a coupon stores `Cart.appliedCoupon` **without** incrementing `Coupon.usedCount`.
- Cart retrieval and item mutations (`getCart`, `addItemToCart`, `updateItemQuantity`, `removeItemFromCart`) automatically revalidate `Cart.appliedCoupon`. If a cart change makes the coupon ineligible (e.g., dropping below `minOrderAmount`), `Cart.appliedCoupon` is cleared automatically.

### Checkout Transaction & Concurrency Safety (`POST /api/v1/orders/checkout`)
Inside `session.withTransaction(...)`:
1. Cart is atomically claimed & cleared (`Cart.findOneAndUpdate`), preventing concurrent double-checkouts by the same customer (which guarantees `perUserLimit` cannot be bypassed by parallel requests from the same user).
2. Coupon eligibility is re-evaluated against live DB products, `orderItems`, and `subtotal`.
3. Global `usageLimit` is enforced atomically via:
   ```js
   Coupon.findOneAndUpdate(
     { _id: couponId, isActive: true, $or: [{ usageLimit: null }, { $expr: { $lt: ['$usedCount', '$usageLimit'] } }] },
     { $inc: { usedCount: 1 } },
     { new: true, session }
   )
   ```
   MongoDB's document-level write lock serializes concurrent checkouts across different customers so `usedCount` can never exceed `usageLimit`.
4. If inventory deduction or any checkout step fails, the entire transaction rolls back — `usedCount` is never incremented on failed checkouts.
5. Immutable `coupon` snapshot (`couponId`, `code`, `discountType`, `discountValue`, `discountAmount`) is stored on `Order`.

---

## 4. Admin Coupon Management (`/api/v1/admin/coupons`)

Protected with `authenticate, authorize('admin', 'super_admin')`:
- `GET /api/v1/admin/coupons` — Paginated list with `search` (`code`, `description`), `discountType`, and `status` (`all`, `active`, `inactive`, `expired`, `upcoming`).
- `GET /api/v1/admin/coupons/:id` — Detailed view with populated `applicableCategories`, `applicableProducts`, and `createdBy`.
- `POST /api/v1/admin/coupons` — Create coupon (`code` normalized trim+uppercase; duplicate returns `409 Conflict`).
- `PATCH /api/v1/admin/coupons/:id` — Edit coupon fields, toggle `isActive`, or adjust dates/limits.
- `DELETE /api/v1/admin/coupons/:id` — Permanently deletes unused coupons; **safely deactivates** (`isActive = false`) if the coupon has already been used in any `Order`.

---

## 5. Integration & Regression Test Results

Verified against live MongoDB Atlas (`reham_bookstore`) with isolated test records cleaned up afterward:
- `npm run test:coupons`: 16 integration tests covering Admin CRUD, validation guards, Cart apply/remove/auto-invalidation, mixed product/category restrictions, max discount caps, per-user & global limits, concurrent checkout race protection, transaction rollback, and safe deactivation.
