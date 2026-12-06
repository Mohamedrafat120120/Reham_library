# Reviews & Ratings Management Specification

> **Module**: Phase 9 — Reviews & Ratings Management  
> **Status**: Completed & Verified  
> **Backend Base URI**: `/api/v1`  
> **Database**: MongoDB Atlas (`reham_bookstore`)  
> **Applications Supported**: Customer Storefront (`reham_store`) & Admin Dashboard (`admin panel ريهام`)

---

## 1. Architecture & File Structure

```
backend/src/modules/reviews/
  ├── review.model.js               # Canonical Mongoose Review Schema + Unique (product, user) Index
  ├── ratingAggregation.service.js  # Reusable Source-of-Truth Rating Aggregation Pipeline
  ├── review.validation.js          # Rating (1-5 integer), Comment (3-1000), and Status Validators
  ├── review.service.js             # Customer Review, Verified Purchase & Admin Moderation Logic
  ├── review.controller.js          # Customer & Admin Request Handlers
  ├── review.routes.js              # Customer Self-Service Routes (/api/v1/reviews/*)
  └── adminReview.routes.js         # Admin Moderation Routes (/api/v1/admin/reviews/*)
```

Product-scoped review endpoints (`GET /api/v1/products/:productId/reviews` and `POST /api/v1/products/:productId/reviews`) are mounted inside `product.routes.js` (also available via `/api/v1/books/:productId/reviews`).

---

## 2. Verified Purchase Qualification Rule

`isVerifiedPurchase` is computed **strictly server-side** during review creation (`POST /api/v1/products/:productId/reviews`); any client-supplied `isVerifiedPurchase` field is ignored.

- **Qualifying Rule**:
  ```js
  Order.exists({
    user: userId,
    'items.product': productId,
    status: 'delivered'
  })
  ```
- **Non-Qualifying**:
  - Products only in a cart or wishlist.
  - Orders in `pending`, `confirmed`, `processing`, `shipped`, or `cancelled` states.
  - Products never ordered by the customer.

---

## 3. Rating Aggregation Logic (`ratingAggregation.service.js`)

Whenever a review is created, edited, moderated, or deleted, `recalculateProductRating(productId)` executes a MongoDB `$match` + `$group` aggregation directly over source `Review` documents:

- **Inclusion Rule**: Strictly `status === 'approved'` reviews contribute to `ratingAverage` and `reviewsCount`.
- **Exclusion Rule**: `pending`, `hidden`, and `rejected` reviews are excluded.
- **Zero-Review Handling**: When no `approved` reviews exist, `ratingAverage` resets to `0` and `reviewsCount` resets to `0`.
- **Precision**: `ratingAverage` is rounded to 2 decimal places (`Math.round(avg * 100) / 100`).
- **Concurrency Safety**: Because aggregates are computed from the source `Review` collection rather than incremental counters, concurrent operations never drift out of sync.
- **Serializer Mapping**: `product.serializer.js` maps `Product.ratingAverage` to `rating` (and `ratingAverage`) for both Storefront and Admin responses.

---

## 4. API Endpoints Reference

### Public & Customer Endpoints
- `GET /api/v1/products/:productId/reviews` — Public (guests allowed). Returns paginated `approved` reviews + `{ ratingAverage, reviewsCount }` summary.
- `POST /api/v1/products/:productId/reviews` — `authenticate, authorize('customer')`. Submits integer `rating` (1..5) and `comment` (3..1000 chars). Defaults to `status: 'approved'`. Enforces one review per customer per product (`409 Conflict` on duplicate).
- `GET /api/v1/reviews/my-reviews` — `authenticate, authorize('customer')`. Paginated list of the customer's own reviews.
- `PATCH /api/v1/reviews/:reviewId` — `authenticate, authorize('customer')`. Updates `rating` and/or `comment` on own review (`403` for other users). Cannot modify moderation `status` or `isVerifiedPurchase`.
- `DELETE /api/v1/reviews/:reviewId` — `authenticate, authorize('customer')`. Deletes own review (`403` for other users) and recalculates product rating.

### Admin Moderation Endpoints (`/api/v1/admin/reviews`)
Protected with `authenticate, authorize('admin', 'super_admin')`:
- `GET /api/v1/admin/reviews` — Paginated list with `status` (`all | approved | pending | hidden | rejected`), `productId`, and `search` (comment, product name/SKU, customer name/email).
- `GET /api/v1/admin/reviews/:id` — Full review details including populated `product`, `user`, and `moderatedBy`.
- `PATCH /api/v1/admin/reviews/:id/status` — Transitions moderation status, records `moderatedBy` & `moderatedAt`, and recalculates product rating.
- `DELETE /api/v1/admin/reviews/:id` — Deletes review and recalculates product rating.

---

## 5. Integration & Regression Test Results

Verified against live MongoDB Atlas (`reham_bookstore`) with isolated test records cleaned up afterward:
- `npm run test:reviews`: 11 integration tests covering guest/auth boundaries, rating & comment validations, duplicate prevention, verified purchase rules, ownership enforcement, admin moderation, zero-review reset, and concurrent aggregation consistency.
