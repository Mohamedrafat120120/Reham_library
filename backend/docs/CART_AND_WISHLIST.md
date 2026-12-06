# Shopping Cart & Wishlist Management Specification

> **Module**: Phase 6 — Shopping Cart & Wishlist Management  
> **Status**: Completed & Verified  
> **Backend Base URI**: `/api/v1`  
> **Database**: MongoDB Atlas (`reham_bookstore`)  
> **Access Scope**: Authenticated Customers (`role: 'customer'`)

---

## 1. Overview & Architecture

Phase 6 implements server-authoritative Shopping Cart and Wishlist APIs for authenticated customers of the Reham Bookstore Storefront (`reham_store`).

```
backend/src/modules/
  ├── carts/
  │   ├── cart.model.js
  │   ├── cart.validation.js
  │   ├── cart.service.js
  │   ├── cart.controller.js
  │   └── cart.routes.js         # /api/v1/cart
  └── wishlists/
      ├── wishlist.model.js
      ├── wishlist.validation.js
      ├── wishlist.service.js
      ├── wishlist.controller.js
      └── wishlist.routes.js     # /api/v1/wishlist
```

---

## 2. Security & Ownership Rules

1. **Customer-Only Access**: All `/api/v1/cart/*` and `/api/v1/wishlist/*` routes are protected by `authenticate` and `authorize('customer')`.
   - Unauthenticated guests receive `401 Unauthorized`.
   - Non-customer accounts (`admin`, `super_admin`) receive `403 Forbidden`.
2. **JWT-Derived Identity**: The customer's MongoDB `_id` is strictly extracted from `req.user._id` (verified JWT), never from request bodies or query parameters.
3. **Cross-Customer Isolation**: Every query and mutation scopes strictly to `{ user: req.user._id }`, preventing cross-customer access.
4. **Server-Side Pricing Authority**: Frontend-submitted prices are never accepted. Unit prices and subtotals are always computed from live MongoDB `Product` documents (`discountPrice` when lower than `price`, otherwise `price`), rounded to 2 decimal places in **EGP**.

---

## 3. Shopping Cart API (`/api/v1/cart`)

### Business Rules
- **No Duplicate Entries**: Adding an existing product increments its `quantity` rather than creating a second row.
- **Quantity Validation**: Must be a positive integer between `1` and `100`. Zero or negative values return `400 Bad Request`.
- **Inventory Enforcement**:
  - When `trackInventory !== false`: new additions and quantity updates cannot exceed `product.stockQuantity`.
  - When `trackInventory === false` (e.g., printing/binding services): no stock limit is applied.
  - Cart operations **do not** reserve or deduct stock (reservation/deduction happens at checkout).
- **Unavailable / Inactive Items**: Only `status: 'active'` products can be newly added. If an item already in the cart later becomes inactive, out of stock, or deleted, `GET /api/v1/cart` flags `hasUnavailableItems: true` and annotates the item's `availabilityStatus` (`'unavailable' | 'out_of_stock' | 'insufficient_stock' | 'deleted'`), excluding inactive items from the payable `subtotal`.

### Endpoints

#### 1. Get Cart
- **Route**: `GET /api/v1/cart`
- **Response `200 OK`**:
  ```json
  {
    "status": "success",
    "data": {
      "cart": {
        "id": "...",
        "user": "...",
        "items": [
          {
            "productId": "...",
            "product": { "...Store-serialized product..." },
            "quantity": 2,
            "unitPrice": 150,
            "oldPrice": 200,
            "itemSubtotal": 300,
            "isAvailable": true,
            "availabilityStatus": "available",
            "availabilityMessage": "",
            "addedAt": "2026-11-28T00:00:00.000Z"
          }
        ],
        "totalItems": 2,
        "distinctItems": 1,
        "subtotal": 300,
        "currency": "EGP",
        "hasUnavailableItems": false,
        "updatedAt": "2026-11-28T00:00:00.000Z"
      }
    }
  }
  ```

#### 2. Add Item to Cart
- **Route**: `POST /api/v1/cart/items`
- **Body**: `{ "productId": "<ObjectId>", "quantity": 1 }`
- **Responses**:
  - `200 OK`: Updated cart.
  - `400 Bad Request`: Invalid `productId`, invalid quantity, inactive product, or requested total exceeds stock.
  - `404 Not Found`: Product not found.

#### 3. Update Item Quantity
- **Route**: `PATCH /api/v1/cart/items/:productId`
- **Body**: `{ "quantity": 3 }`
- **Responses**:
  - `200 OK`: Updated cart.
  - `400 Bad Request`: Invalid `productId`, quantity `<= 0` or `> 100`, inactive product, or quantity exceeds stock.
  - `404 Not Found`: Cart or item not found.

#### 4. Remove Item from Cart
- **Route**: `DELETE /api/v1/cart/items/:productId`
- **Responses**: `200 OK` (updated cart) or `404 Not Found`.

#### 5. Clear Cart
- **Route**: `DELETE /api/v1/cart`
- **Responses**: `200 OK` (empty cart).

---

## 4. Wishlist API (`/api/v1/wishlist`)

### Business Rules
- **Duplicate Prevention**: Adding a product already in the wishlist is idempotent (`200 OK`, `alreadyInWishlist: true`) and does not duplicate the entry.
- **Serializer Compatibility**: Uses `serializeStoreProduct` so wishlist items match Storefront `BookCard` expectations (`id`, `title`, `price`, `oldPrice`, `cover`, `inStock`, etc.).
- **Deleted/Inactive Safety**: Deleted products are safely filtered out on retrieval; inactive products are marked `isAvailable: false`.

### Endpoints

#### 1. Get Wishlist
- **Route**: `GET /api/v1/wishlist`
- **Response `200 OK`**:
  ```json
  {
    "status": "success",
    "data": {
      "wishlist": {
        "id": "...",
        "user": "...",
        "items": [ { "...Store-serialized product...", "productId": "...", "isAvailable": true, "addedAt": "..." } ],
        "totalWishlist": 1,
        "updatedAt": "2026-11-28T00:00:00.000Z"
      }
    }
  }
  ```

#### 2. Add Item to Wishlist
- **Route**: `POST /api/v1/wishlist/items`
- **Body**: `{ "productId": "<ObjectId>" }`
- **Responses**: `200 OK`, `400 Bad Request` (invalid ID or inactive product), `404 Not Found`.

#### 3. Move Wishlist Item to Cart (Atomic Failure Safety)
- **Route**: `POST /api/v1/wishlist/items/:productId/move-to-cart`
- **Body (Optional)**: `{ "quantity": 1 }`
- **Execution Order**:
  1. Verifies the item exists in the customer's wishlist.
  2. Executes `cartService.addItemToCart(userId, productId, quantity)` **first**.
  3. Only if cart addition succeeds does it remove the item from the wishlist.
  4. If cart addition fails (e.g., out of stock, inactive, exceeds stock), the wishlist item is **strictly preserved**.
- **Response `200 OK`**: Returns `{ cart, wishlist }`.

#### 4. Remove Item from Wishlist
- **Route**: `DELETE /api/v1/wishlist/items/:productId`

#### 5. Clear Wishlist
- **Route**: `DELETE /api/v1/wishlist`

---

## 5. Integration Test Coverage (`npm run test:cart`)

All 25 automated tests in `src/tests/cartAndWishlist.test.js` verify live MongoDB Atlas operations using isolated test data:
- Guest `401` and Admin `403` enforcement on both Cart and Wishlist.
- Server-side EGP pricing (`discountPrice` vs `price`), subtotal, and item counts.
- Duplicate product merging in Cart & duplicate prevention in Wishlist.
- Quantity increases/decreases, zero/negative rejections (`400`), invalid ObjectId rejections (`400`).
- Inventory cap enforcement (`trackInventory: true`) and untracked service bypass (`trackInventory: false`).
- Graceful handling of products becoming inactive after addition.
- Cross-customer ownership isolation.
- Move-to-Cart integration including partial-failure wishlist preservation.
