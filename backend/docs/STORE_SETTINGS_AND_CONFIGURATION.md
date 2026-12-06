# Store Settings & Admin Configuration Specification

> **Module**: Phase 10 — Store Settings & Admin Configuration  
> **Status**: Completed & Verified  
> **Backend Base URI**: `/api/v1`  
> **Database**: MongoDB Atlas (`reham_bookstore`, singleton `key: 'default'`)  
> **Applications Supported**: Customer Storefront (`reham_store`) & Admin Dashboard (`admin panel ريهام`)

---

## 1. Architecture & File Structure

```
backend/src/modules/store-settings/
  ├── storeSetting.model.js         # Singleton Schema (key: 'default', 27 Egyptian governorates)
  ├── storeSetting.serializer.js    # Public Allowlist Serializer vs Full Admin Serializer
  ├── storeSetting.validation.js    # Strict Field Allowlist, Mass-Assignment Guard & Validators
  ├── storeSetting.service.js       # Partial Update Logic, Role Sensitivity & Audit Logging
  ├── storeSetting.controller.js    # Public & Admin Request Handlers
  ├── storeSetting.routes.js        # Public Route (/api/v1/store/settings)
  └── adminStoreSetting.routes.js   # Admin Routes (/api/v1/admin/settings)
```

---

## 2. Authorization & Security Rules

| Role | `GET /store/settings` | `GET /admin/settings` | `PATCH /admin/settings` (General Info, Contact, Social, Banner) | `PATCH /admin/settings` (Shipping, InstaPay, COD) |
|---|---|---|---|---|
| **Guest / Customer** | ✅ Allowed | ❌ `401` / `403` | ❌ `401` / `403` | ❌ `401` / `403` |
| **Admin (`admin`)** | ✅ Allowed | ✅ Allowed | ✅ Allowed | ❌ `403 Forbidden` |
| **Super Admin (`super_admin`)** | ✅ Allowed | ✅ Allowed | ✅ Allowed | ✅ Allowed |

### Security Protections
- **Strict Field Allowlist**: Only `storeName`, `storeEnglishName`, `slogan`, `description`, `contact`, `instaPay`, `cashOnDeliveryEnabled`, `shipping`, `socialLinks`, and `specialOfferBanner` are accepted. Any unknown or protected field (`key`, `_id`, `updatedBy`) is rejected with `400 Bad Request`.
- **Public Allowlist Serialization**: `GET /api/v1/store/settings` strips `_id`, `key`, `updatedBy`, timestamps, inactive governorates, and hides `specialOfferBanner` (returns `null`) whenever `isActive === false`.
- **Audit Trail**: Records `updatedBy` on the singleton document and logs the acting role, user ID, and modified section keys without exposing sensitive values.

---

## 3. Supported Settings & Partial Updates

1. **Store Info**: `storeName`, `storeEnglishName`, `slogan`, `description`.
2. **Contact**: `whatsappNumber`, `displayWhatsappNumber`, `supportPhone`, `email`, `address`, `workingHours` (validates Egyptian 11-digit mobile numbers and email format).
3. **Social Links**: `facebook`, `instagram`, `tiktok`, `telegram` (validates `http://` / `https://` URLs).
4. **Promotional Banner (`specialOfferBanner`)**: `isActive`, `badgeText`, `title`, `subtitle`, `discountLabel`, `endsAt`, `ctaLink`.
5. **Payment Settings (`super_admin` only)**:
   - `instaPay`: `enabled`, `username`, `accountHolderName`, `bankName`, `phone`, `instructions`.
   - `cashOnDeliveryEnabled`: boolean (`false` by default).
6. **Shipping Configuration (`super_admin` only)**:
   - `defaultFee` (EGP), `freeShippingThreshold` (EGP), `estimatedDays`.
   - `governorateRates`: Partial updates by `id` (e.g., `[{ id: 'cairo', fee: 55 }]`) validate against the 27 approved Egyptian governorates and preserve all unspecified governorates.

---

## 4. Checkout & Order Integration

- **Immediate Effect**: `OrderService.checkout` reads the live `StoreSetting` singleton on every checkout, immediately reflecting updated governorate shipping fees, free shipping threshold, and `cashOnDeliveryEnabled`.
- **Immutable Order Snapshots**: Updating `StoreSetting` never mutates `shippingAddress` or `pricing.shippingFee` on previously placed `Order` documents.

---

## 5. Integration & Regression Test Results

Verified against live MongoDB Atlas (`reham_bookstore`) with automatic restoration of the original `StoreSetting` singleton after tests:
- `npm run test:settings`: 8 integration tests covering public allowlisting, banner active/inactive toggling, customer/admin/super_admin RBAC boundaries, mass-assignment & format validations, partial updates, checkout integration, and snapshot immutability.
