# Products & Categories Management Specification

> **Module**: Phase 5 — Products & Categories Management  
> **Status**: Completed & Verified  
> **Backend Base URI**: `/api/v1`  
> **Database**: MongoDB Atlas (`reham_bookstore`)  
> **Applications Supported**: 
> 1. Customer Storefront (`reham_store`, Port 5173)  
> 2. Admin Dashboard (`admin panel ريهام`, Port 5174)

---

## 1. Overview & Architecture

Phase 5 delivers complete Product and Category management APIs satisfying both the public Customer Storefront and the secure Admin Dashboard.

The architecture strictly adheres to the project's Modular MVC + Service Layer pattern:
```
backend/src/modules/
  ├── categories/
  │   ├── category.model.js
  │   ├── category.validation.js
  │   ├── category.service.js
  │   ├── category.controller.js
  │   ├── category.routes.js         # Public Storefront (/api/v1/categories)
  │   └── adminCategory.routes.js    # Admin Protected (/api/v1/admin/categories)
  └── products/
      ├── product.model.js
      ├── product.serializer.js      # Dual Frontend Compatibility Layer
      ├── product.validation.js
      ├── product.service.js
      ├── product.controller.js
      ├── product.routes.js         # Public Storefront (/api/v1/products & /api/v1/books)
      └── adminProduct.routes.js    # Admin Protected (/api/v1/admin/products)
```

---

## 2. Pricing Duality & Frontend Compatibility Layer

### The Challenge
- **Canonical Database Model**:
  ```json
  {
    "price": 250,          // Base / Original Retail Price
    "discountPrice": 200   // Discounted / Sale Price (optional)
  }
  ```
- **Storefront Expectation**:
  The storefront displays `price` as the current active selling price (i.e. `discountPrice` when present, else `price`), and `oldPrice` as the crossed-out original base price.
- **Admin Dashboard Expectation**:
  The admin table and forms display `price` as base price and `discountPrice` as the promotional sale price.

### The Solution: `product.serializer.js`
The serializer bridges this seamlessly without modifying either frontend:

#### Storefront Serialization (`serializeStoreProduct`)
- `price`: Effective price (`product.discountPrice > 0 ? product.discountPrice : product.price`).
- `oldPrice`: Base price when discounted (`product.discountPrice > 0 ? product.price : null`).
- `hasDiscount`: Boolean flag indicating if discounted.
- `cover`: Primary image URL (`images[0]`).
- `gallery`: Array of all images (`images`).
- `inStock`: `stockQuantity > 0`.
- `category`: Category slug string or populated object.
- `specifications`: Mapped object containing `pages`, `author`, `publisher`, `publicationYear`, `isbn`, `language`, `coverType`, `productType`.

#### Admin Serialization (`serializeAdminProduct`)
- Preserves raw canonical structure: `price` (base price) and `discountPrice` (sale price).
- Standardizes `stockQuantity`, `sku`, `isActive`, `isFeatured`, `images`, and populated `category`.

---

## 3. Categories API Reference

### Public Store Endpoints

#### 1. List Active Categories
- **Route**: `GET /api/v1/categories`
- **Access**: Public
- **Description**: Returns all active categories with dynamically aggregated product counts.
- **Response `200 OK`**:
  ```json
  {
    "success": true,
    "count": 10,
    "data": [
      {
        "id": "60d0fe4f5311236168a109ca",
        "_id": "60d0fe4f5311236168a109ca",
        "name": {
          "ar": "أقلام وأدوات كتابة",
          "en": "Pens & Writing Tools"
        },
        "slug": "pens-writing",
        "description": { "ar": "...", "en": "..." },
        "image": "https://example.com/images/pens.jpg",
        "icon": "pen",
        "productCount": 24,
        "subcategories": [
          { "name": { "ar": "أقلام حبر", "en": "Ink Pens" }, "slug": "ink-pens" }
        ]
      }
    ]
  }
  ```

#### 2. Get Category by Slug or ID
- **Route**: `GET /api/v1/categories/:slug`
- **Access**: Public
- **Description**: Returns a single active category by its URL slug or MongoDB `_id`.
- **Response `200 OK`**:
  ```json
  {
    "success": true,
    "data": { ...categoryDetails, "productCount": 15 }
  }
  ```

---

### Admin Categories Endpoints (`/api/v1/admin/categories`)

Protected with `authenticate` and `authorize('admin', 'super_admin')`.

#### 1. List Categories (Admin)
- **Route**: `GET /api/v1/admin/categories`
- **Query Params**: `includeInactive=true`, `search=...`
- **Response `200 OK`**: Array of all categories including inactive ones.

#### 2. Get Category Details (Admin)
- **Route**: `GET /api/v1/admin/categories/:id`
- **Response `200 OK`**: Full category document with subcategories and product counts.

#### 3. Create Category (Admin)
- **Route**: `POST /api/v1/admin/categories`
- **Body**:
  ```json
  {
    "name": { "ar": "أدوات فنية", "en": "Art Supplies" },
    "slug": "art-supplies",
    "description": { "ar": "خامات وأدوات الرسم", "en": "Drawing supplies" },
    "image": "https://example.com/art.jpg",
    "icon": "palette",
    "subcategories": [
      { "name": { "ar": "ألوان زيتية", "en": "Oil Paints" }, "slug": "oil-paints" }
    ],
    "isActive": true
  }
  ```
- **Response `201 Created`**: New category record.
- **Constraints**: Duplicate slugs return `409 Conflict`.

#### 4. Update Category (Admin)
- **Route**: `PATCH /api/v1/admin/categories/:id`
- **Body**: Partial update fields.
- **Response `200 OK`**: Updated category record.

#### 5. Delete Category with Safe Deletion Guard (Admin)
- **Route**: `DELETE /api/v1/admin/categories/:id`
- **Business Rule (Safe Deletion)**: A category cannot be deleted if any products currently reference its `_id`.
- **Conflict Response `400 Bad Request`**:
  ```json
  {
    "success": false,
    "error": "Cannot delete category because 5 products are currently assigned to it. Reassign or delete those products first."
  }
  ```
- **Success Response `200 OK`**:
  ```json
  {
    "success": true,
    "message": "Category deleted successfully."
  }
  ```

---

## 4. Products API Reference

### Public Store Endpoints

#### 1. List Storefront Products
- **Route**: `GET /api/v1/products`
- **Alias Route**: `GET /api/v1/books` (Provides full backward-compatibility for frontend books views)
- **Query Parameters**:
  | Parameter | Type | Default | Description |
  |---|---|---|---|
  | `page` | integer | `1` | Page number |
  | `limit` | integer | `20` | Items per page (max 100) |
  | `category` | string | - | Filter by category ID or slug |
  | `subcategory` | string | - | Filter by subcategory slug |
  | `productType` | string | - | Filter (`book`, `stationery`, `office_supply`, `bag_pencilcase`, `art_supply`, `other`) |
  | `search` | string | - | Search keyword (matches name.ar, name.en, author, SKU, description) |
  | `minPrice` | number | - | Minimum selling price |
  | `maxPrice` | number | - | Maximum selling price |
  | `inStockOnly`| boolean| `false` | When `true`, filters `stockQuantity > 0` |
  | `featured` | boolean| - | Filter featured products |
  | `sort` | string | `featured` | Sort order (`featured`, `price_asc`, `price_desc`, `rating`, `newest`, `popular`) |

- **Response `200 OK`**:
  ```json
  {
    "success": true,
    "count": 1,
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 1,
      "totalPages": 1,
      "hasMore": false
    },
    "data": [
      {
        "id": "673f1a0e8d9c1234567890ab",
        "_id": "673f1a0e8d9c1234567890ab",
        "name": "ألوان مائية فنية",
        "nameAr": "ألوان مائية فنية",
        "nameEn": "Artist Watercolor Set",
        "slug": "artist-watercolor-set-rhm-9999",
        "sku": "RHM-9999",
        "price": 200,
        "oldPrice": 250,
        "hasDiscount": true,
        "discountPercentage": 20,
        "inStock": true,
        "stock": 45,
        "cover": "https://example.com/watercolor1.jpg",
        "images": ["https://example.com/watercolor1.jpg"],
        "rating": 5,
        "ratingsCount": 12,
        "productType": "art_supply",
        "category": {
          "id": "60d0fe4f5311236168a109ca",
          "name": { "ar": "أدوات فنية", "en": "Art Supplies" },
          "slug": "art-supplies"
        }
      }
    ]
  }
  ```

#### 2. Featured Products
- **Route**: `GET /api/v1/products/featured`
- **Query Params**: `limit=8`
- **Response `200 OK`**: Top active featured products serialized for Storefront.

#### 3. Products by Category
- **Route**: `GET /api/v1/products/category/:slug`
- **Query Params**: Supports all standard pagination, filter, and sort options.
- **Response `200 OK`**: Products belonging to the specified category slug.

#### 4. Product Details
- **Route**: `GET /api/v1/products/:id`
- **Param**: MongoDB `_id` or unique `slug`.
- **Response `200 OK`**: Full storefront product details including specifications and gallery.

---

### Admin Products Endpoints (`/api/v1/admin/products`)

Protected with `authenticate` and `authorize('admin', 'super_admin')`.

#### 1. List Products (Admin)
- **Route**: `GET /api/v1/admin/products`
- **Query Params**: `page`, `limit`, `search`, `category`, `isActive`, `sort`
- **Response `200 OK`**: Full administrative product list with unmasked stock, base price, and discount price.

#### 2. Get Product by ID (Admin)
- **Route**: `GET /api/v1/admin/products/:id`
- **Response `200 OK`**: Complete canonical product record.

#### 3. Create Product (Admin)
- **Route**: `POST /api/v1/admin/products`
- **Body**:
  ```json
  {
    "name": { "ar": "دفتر ملاحظات جلدي", "en": "Leather Notebook" },
    "category": "60d0fe4f5311236168a109ca",
    "productType": "stationery",
    "price": 120,
    "discountPrice": 95,
    "stockQuantity": 30,
    "sku": "RHM-NOTE-001",
    "images": ["https://example.com/notebook.jpg"],
    "specifications": { "pages": 160, "language": "ar" },
    "isFeatured": true,
    "isActive": true
  }
  ```
- **Response `201 Created`**: Returns newly created product.
- **Automatic Fields**: If `sku` is omitted, an SKU is automatically generated (`RHM-XXXXXX`).

#### 4. Update Product (Admin)
- **Route**: `PATCH /api/v1/admin/products/:id`
- **Body**: Partial update fields (e.g. adjust `stockQuantity`, `price`, `discountPrice`, `isActive`).
- **Response `200 OK`**: Returns updated product.

#### 5. Delete Product (Admin)
- **Route**: `DELETE /api/v1/admin/products/:id`
- **Response `200 OK`**: Deletes product from database.

---

## 5. Business Rules & Validation Constraints

1. **Pricing Rule**:
   - `price` represents the base retail price and must be positive (`price > 0`).
   - `discountPrice` must always be strictly less than `price` (`discountPrice < price`).
   - A payload violating `discountPrice >= price` is rejected with `400 Bad Request`.
2. **Stock Constraint**:
   - `stockQuantity` must be a non-negative integer (`stockQuantity >= 0`).
3. **Category Referential Integrity**:
   - Creating or updating a product with a non-existent `category` returns `400 Bad Request`.
4. **Safe Category Deletion**:
   - Deleting a category with active product associations returns `400 Bad Request` with an explanatory message.
5. **SKU Uniqueness**:
   - Each SKU is unique in the system. Submitting a duplicate SKU returns `409 Conflict`.
6. **Role Guard**:
   - Customers attempting to access `/api/v1/admin/*` endpoints receive `403 Forbidden`.

---

## 6. Integration Test Suite Verification

The Phase 5 test suite was executed against the live MongoDB Atlas database (`reham_bookstore`).

**Execution command**:
```bash
npm run test:products
```

**Results**:
- **Total Tests**: 25
- **Passed**: 25
- **Failed**: 0
- **Execution Time**: ~12 seconds

### Test Breakdown
| # | Test Scenario | Expected Status | Result |
|---|---|---|---|
| 1 | Categories: Public listing returns 200 and categories array with counts | `200 OK` | ✅ PASS |
| 2 | Categories: Public details by slug returns 200 and category details | `200 OK` | ✅ PASS |
| 3 | Categories: Unknown slug returns 404 Not Found | `404 Not Found` | ✅ PASS |
| 4 | Categories: Admin creates category with subcategories returns 201 | `201 Created` | ✅ PASS |
| 5 | Categories: Duplicate slug returns 409 Conflict | `409 Conflict` | ✅ PASS |
| 6 | Categories: Invalid category payload returns 400 Bad Request | `400 Bad Request` | ✅ PASS |
| 7 | Categories: Admin updates category returns 200 | `200 OK` | ✅ PASS |
| 8 | Categories: Customer token is rejected from admin category endpoints | `403 Forbidden` | ✅ PASS |
| 9 | Products: Admin creates product with base & discount price returns 201 | `201 Created` | ✅ PASS |
| 10 | Products: `discountPrice >= price` is rejected with 400 Bad Request | `400 Bad Request` | ✅ PASS |
| 11 | Products: Negative stock quantity is rejected with 400 | `400 Bad Request` | ✅ PASS |
| 12 | Products: Non-existent categoryId is rejected with 400 | `400 Bad Request` | ✅ PASS |
| 13 | Products: Duplicate SKU is rejected with 409 Conflict | `409 Conflict` | ✅ PASS |
| 14 | Products: Public listing maps store pricing (`price`=sale, `oldPrice`=base) | `200 OK` | ✅ PASS |
| 15 | Products: `/books` endpoint alias works identically for Storefront | `200 OK` | ✅ PASS |
| 16 | Products: Public details by ID returns 200 with full details | `200 OK` | ✅ PASS |
| 17 | Products: Public `/products/featured` returns only featured active products | `200 OK` | ✅ PASS |
| 18 | Products: `/products/category/:slug` filters products accurately | `200 OK` | ✅ PASS |
| 19 | Products: Search query matches product name and SKU | `200 OK` | ✅ PASS |
| 20 | Products: Pagination and sorting returns structured metadata | `200 OK` | ✅ PASS |
| 21 | Products: Admin updates product stock and prices returns 200 | `200 OK` | ✅ PASS |
| 22 | Products: Customer token rejected from `/admin/products` with 403 | `403 Forbidden` | ✅ PASS |
| 23 | Safe Deletion: Cannot delete category while products are assigned (400) | `400 Bad Request` | ✅ PASS |
| 24 | Products: Admin deletes product returns 200 | `200 OK` | ✅ PASS |
| 25 | Safe Deletion: Category deleted successfully once products are removed | `200 OK` | ✅ PASS |
