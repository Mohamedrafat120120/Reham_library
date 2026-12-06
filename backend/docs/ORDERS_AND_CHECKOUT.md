# Orders & Checkout Management Specification

> **Module**: Phase 7 — Orders & Checkout Management  
> **Status**: Completed & Verified  
> **Backend Base URI**: `/api/v1`  
> **Database**: MongoDB Atlas (`reham_bookstore`)  
> **Applications Supported**: Customer Storefront (`reham_store`) & Admin Dashboard (`admin panel ريهام`)

---

## 1. Architecture & File Structure

```
backend/src/modules/orders/
  ├── order.model.js          # Canonical Mongoose Order Schema + Snapshots + Lifecycle
  ├── order.validation.js     # Payload validators & Storefront checkout adapter
  ├── order.service.js        # ACID Transaction Checkout, Shipping, Lifecycle & Stock Guards
  ├── order.controller.js     # Customer & Admin Request Handlers
  ├── order.routes.js         # Customer Routes (/api/v1/orders/*)
  └── adminOrder.routes.js    # Admin Routes (/api/v1/admin/orders/*)
```

---

## 2. Customer Checkout Flow (`POST /api/v1/orders/checkout`)

### Server-Side Execution Pipeline (ACID Transaction)
1. **Authentication & Role Check**: Requires `authenticate` + `authorize('customer')`. User ID is derived strictly from `req.user._id`.
2. **Store Policy & Shipping Validation**:
   - Reads singleton `StoreSetting` (`key: 'default'`).
   - Rejects `cash_on_delivery` when `StoreSetting.cashOnDeliveryEnabled === false` (`400 Bad Request`).
   - Validates `governorateId` (or `governorate`) against active entries in `StoreSetting.shipping.governorateRates`.
3. **Atomic Cart Claim**:
   - Atomically reads and clears the customer's non-empty cart inside a MongoDB `session.withTransaction(...)` using `Cart.findOneAndUpdate({ user, 'items.0': { $exists: true } }, { $set: { items: [], appliedCoupon: null } })`.
   - Prevents duplicate orders or duplicate stock deductions on concurrent double-clicks; if the transaction aborts due to any downstream error, the cart clearance rolls back automatically.
4. **Product Revalidation & Atomic Stock Deduction**:
   - Every cart item is re-fetched from MongoDB `Product`. Inactive or missing products abort the transaction (`400 Bad Request`).
   - For `trackInventory: true` products, stock is deducted atomically via `Product.findOneAndUpdate({ _id, status: 'active', trackInventory: true, stockQuantity: { $gte: qty } }, { $inc: { stockQuantity: -qty } })`. Negative inventory is impossible.
   - For `trackInventory: false` products (e.g., printing/binding services), stock deduction is skipped.
5. **Server-Side EGP Pricing & Shipping**:
   - Unit selling price: `discountPrice` when `< price`, otherwise `price`. Frontend prices/totals are ignored.
   - Shipping fee: `0 EGP` when `subtotal >= StoreSetting.shipping.freeShippingThreshold` (when threshold > 0), otherwise `matchedGovernorate.fee`.
   - Final total: `subtotal - discountAmount + shippingFee` (coupons reserved for dedicated phase).
6. **Immutable Order Snapshot**:
   - Stores immutable product snapshots (`name`, `sku`, `image`, `originalUnitPrice`, `unitPrice`, `quantity`, `lineTotal`, `trackInventorySnapshot`), `shippingAddress`, `pricing`, `payment`, `inventoryDeducted: true`, and initial `statusHistory`.

---

## 3. Payment Lifecycle

| Method | Initial `payment.status` | Rules |
|---|---|---|
| `instapay` | `pending_verification` | Never marked `paid` automatically; requires manual verification by an authorized Admin via `PATCH /api/v1/admin/orders/:id/payment-status`. |
| `cash_on_delivery` | `pending` | Rejected (`400`) while `StoreSetting.cashOnDeliveryEnabled` is `false`. |

- `order.status` and `payment.status` are strictly separated.
- Marking payment as `paid` records `payment.verifiedBy` (Admin ObjectId) and `payment.verifiedAt` (timestamp).

---

## 4. Order Status Lifecycle & Allowed Transitions

Approved statuses: `pending`, `confirmed`, `processing`, `shipped`, `delivered`, `cancelled`.

```
pending     ──▶ confirmed | processing | cancelled
confirmed   ──▶ processing | shipped | cancelled
processing  ──▶ shipped | cancelled
shipped     ──▶ delivered
delivered   ──▶ (terminal — no transitions)
cancelled   ──▶ (terminal — no transitions)
```

### Cancellation & Idempotent Inventory Restoration
- **Customer Cancellation (`PATCH /api/v1/orders/:id/cancel`)**:
  - Allowed only for order owner when `status` is `pending` or `confirmed`.
  - Prohibited once the order reaches `processing`, `shipped`, `delivered`, or `cancelled`.
- **Admin Cancellation (`PATCH /api/v1/admin/orders/:id/status` with `{ status: 'cancelled' }`)**:
  - Allowed from `pending`, `confirmed`, or `processing`.
- **Atomic One-Time Stock Restoration**:
  - Claims restoration atomically via `Order.findOneAndUpdate({ _id, inventoryDeducted: true, inventoryRestored: false }, { $set: { inventoryRestored: true, inventoryRestoredAt: new Date() } })`.
  - Increments `stockQuantity` only for items with `trackInventorySnapshot !== false`.
  - Repeated cancellation requests are rejected (`400 Bad Request`) and never restore stock more than once.

---

## 5. API Endpoints Reference

### Customer Endpoints (`/api/v1/orders`) — `authenticate, authorize('customer')`
- `POST /api/v1/orders/checkout` — Create order from cart (`201 Created`).
- `GET /api/v1/orders/my-orders` — Paginated list of customer's own orders (`page`, `limit`, `status`).
- `GET /api/v1/orders/:id` — Single owned order by `_id` or `orderNumber` (`403` if owned by another user).
- `PATCH /api/v1/orders/:id/cancel` — Cancel eligible owned order and restore stock.

### Admin Endpoints (`/api/v1/admin/orders`) — `authenticate, authorize('admin', 'super_admin')`
- `GET /api/v1/admin/orders` — List all orders with `page`, `limit`, `search` (orderNumber, customer name, phone, email), `status`, `paymentStatus`, `paymentMethod`.
- `GET /api/v1/admin/orders/:id` — Full order details including populated user, `statusHistory`, and `payment.verifiedBy`.
- `PATCH /api/v1/admin/orders/:id/status` — Update `order.status` with strict transition validation & `statusHistory` audit entry.
- `PATCH /api/v1/admin/orders/:id/payment-status` — Update `payment.status` (`pending`, `pending_verification`, `paid`, `failed`, `refunded`) with admin audit trail.

---

## 6. Integration & Regression Test Results

Verified against live MongoDB Atlas (`reham_bookstore`) with isolated test records cleaned up after execution:
- `npm run test:orders`: 18 automated tests covering Checkout, Pricing, Shipping, COD guard, ACID Transaction Rollback, Concurrency, Cancellation & Stock Restoration, Customer Ownership, and Admin Lifecycle/Payment Verification.
- Full regression suite: `npm run verify:models` + `npm run test:all` (`test:auth`, `test:products`, `test:cart`, `test:orders`).
