# Frontend & Backend Full-Stack Integration Guide

> **Project**: Reham Bookstore (`مكتبة ريهام`)  
> **Phase**: Phase 11 — Frontend & Backend Integration  
> **Architecture**: One Unified Node.js + Express + MongoDB Atlas (`reham_bookstore`) Backend serving Two Independent React + Vite Frontends  
> **Backend API Prefix**: `/api/v1`

---

## 1. Applications & Environment Configuration

| Application | Directory | Default Dev Port | Env Variable |
|---|---|---|---|
| **Backend API** | `backend/` | `5000` | `PORT=5000`, `MONGODB_URI=.../reham_bookstore` |
| **Customer Storefront** | `reham_store/` | `5173` | `VITE_API_URL=http://localhost:5000/api/v1` |
| **Admin Dashboard** | `admin panel ريهام/` | `5174` | `VITE_API_URL=http://localhost:5000/api/v1` |

Both frontends include `.env` and `.env.example` using `import.meta.env.VITE_API_URL`. No database credentials or backend secrets are stored in frontend code.

---

## 2. Centralized API Client & Error Handling

- **Storefront**: `reham_store/src/services/api/apiClient.js`
- **Admin Panel**: `admin panel ريهام/src/services/api/apiClient.js`

### Capabilities
- Automatically injects `Authorization: Bearer <token>` from isolated storage keys (`reham_store_auth_token_v1` for Customer, `reham_admin_session_token_v1` for Admin).
- Consistent HTTP error normalization (`400`, `401`, `403`, `404`, `409`, `429`, `500`, and network failures) preserving Arabic error messages without exposing raw stack traces.
- Automatic session cleanup on `401` token expiration/revocation via `reham:auth-expired` and `reham:admin-auth-expired` window events.

---

## 3. Customer Store (`reham_store`) Endpoint Mapping

| Feature | Frontend Service / Context | Backend Endpoint |
|---|---|---|
| **Auth** | `authService.js`, `AuthContext.jsx` | `POST /auth/login`, `POST /auth/register`, `GET /auth/me`, `POST /auth/logout`, `PATCH /auth/profile`, `PATCH /auth/change-password`, `POST /auth/forgot-password`, `POST /auth/reset-password` |
| **Products & Books** | `bookService.js`, `products.api.js` | `GET /products`, `GET /products/featured`, `GET /products/:id` |
| **Categories** | `categoryService.js`, `categories.api.js` | `GET /categories`, `GET /categories/:slug` |
| **Shopping Cart** | `CartContext.jsx`, `cart.api.js` | `GET /cart`, `POST /cart/items`, `PATCH /cart/items/:productId`, `DELETE /cart/items/:productId`, `DELETE /cart` |
| **Coupons** | `CartContext.jsx`, `CartPage.jsx` | `POST /cart/coupon`, `DELETE /cart/coupon` |
| **Wishlist** | `WishlistContext.jsx`, `wishlist.api.js` | `GET /wishlist`, `POST /wishlist/items`, `DELETE /wishlist/items/:productId`, `POST /wishlist/items/:productId/move-to-cart` |
| **Checkout & Orders** | `orderService.js`, `CheckoutPage.jsx`, `MyOrdersPage.jsx` | `POST /orders/checkout`, `GET /orders/my-orders`, `GET /orders/:id`, `PATCH /orders/:id/cancel` |
| **Reviews** | `reviews.api.js`, `BookDetailsPage.jsx` | `GET /products/:productId/reviews`, `POST /products/:productId/reviews` |
| **Store Settings** | `settingsService.js`, `settings.api.js` | `GET /store/settings` |

### Guest vs Customer Permissions
- **Guests** can browse products, categories, search/filter, view product details, view approved reviews, and read public store settings.
- **Guests** attempting protected actions (Add to Cart, Wishlist, Submit Review, Checkout, My Orders, Profile) are prompted to log in via `showAuthPrompt` with return-route preservation.

---

## 4. Admin Dashboard (`admin panel ريهام`) Endpoint Mapping

| Feature | Frontend Service / Context | Backend Endpoint |
|---|---|---|
| **Admin Auth** | `adminAuthService.js`, `AdminAuthContext.jsx` | `POST /auth/admin/login`, `POST /auth/admin/register`, `POST /auth/admin/verify-invite`, `POST /auth/admin/forgot-password`, `POST /auth/admin/reset-password`, `GET /auth/admin/me`, `POST /auth/admin/logout` |
| **Products & Inventory** | `AdminContext.jsx`, `products.api.js` | `GET /admin/products`, `POST /admin/products`, `PATCH /admin/products/:id`, `DELETE /admin/products/:id` |
| **Categories** | `AdminContext.jsx`, `categories.api.js` | `GET /admin/categories`, `POST /admin/categories`, `PATCH /admin/categories/:id`, `DELETE /admin/categories/:id` |
| **Orders & Payments** | `AdminContext.jsx`, `orders.api.js` | `GET /admin/orders`, `GET /admin/orders/:id`, `PATCH /admin/orders/:id/status`, `PATCH /admin/orders/:id/payment-status` |
| **Coupons** | `AdminContext.jsx`, `coupons.api.js` | `GET /admin/coupons`, `POST /admin/coupons`, `PATCH /admin/coupons/:id`, `DELETE /admin/coupons/:id` |
| **Reviews Moderation** | `AdminContext.jsx`, `reviews.api.js` | `GET /admin/reviews`, `PATCH /admin/reviews/:id/status`, `DELETE /admin/reviews/:id` |
| **Store Settings** | `AdminContext.jsx`, `settings.api.js` | `GET /admin/settings`, `PATCH /admin/settings` |

### Role-Based Access Notes & Documented Gaps
- Customer accounts are strictly rejected (`403` with `isCustomerRejection: true`) from Admin login and routes.
- Sensitive shipping/payment settings (`shipping`, `instaPay`, `cashOnDeliveryEnabled`) are restricted on the backend to `super_admin` (`403` for regular `admin`).
- **Missing Dedicated Admin Customers API**: Customer metrics in `AdminContext` are derived from `orders` (`shippingAddress.phone` / `customerName`), as no dedicated `/api/v1/admin/customers` CRUD endpoint was defined in Phases 1–10.
- **Dedicated Admin UI Views for Coupons / Reviews / Settings**: `AdminContext` and `src/services/api/` expose full API clients and state/actions for Coupons, Reviews Moderation, and Store Settings, while preserving the existing Admin UI pages (`DashboardOverview`, `ProductsPage`, `CategoriesPage`, `OrdersPage`) without altering their visual design.

---

## 5. Build & Run Instructions

### 1. Backend API
```bash
cd backend
npm install
npm run dev          # Starts Express API on http://localhost:5000
npm run test:all     # Runs all integration suites
```

### 2. Customer Storefront
```bash
cd reham_store
npm run dev          # Starts Storefront on http://localhost:5173
npm run build        # Production build -> reham_store/dist/
```

### 3. Admin Dashboard
```bash
cd "admin panel ريهام"
npm run dev          # Starts Admin Panel on http://localhost:5174
npm run build        # Production build -> admin panel ريهام/dist/
```
