# Phase 4: Authentication & Authorization Architecture

## Reham Bookstore Unified Backend (`reham_bookstore`)

---

## 1. Architectural Overview

The **Reham Bookstore Unified Backend** serves two separate React + Vite frontend applications:
1. **Customer Storefront** (Port `5173`) — Public book browsing, ordering, and customer account management.
2. **Admin Dashboard** (Port `5174`) — Inventory management, order tracking, and administrative control.

Both applications share:
- **One unified MongoDB database** (`reham_bookstore`).
- **One canonical `User` collection** (`users`).
- **Unified JWT authentication and authorization infrastructure**.

However, customer and administrative authentication flows are strictly segregated to enforce the principle of least privilege:
- **Customers** can never escalate privileges to administrative roles (`customer` is strictly enforced during public registration).
- **Admins** can only register using valid, authorized, cryptographically hashed invitation codes created by a `super_admin`.
- **Super Admins** are never created via public registration endpoints; they are bootstrapped securely using a protected CLI procedure (`npm run bootstrap:super-admin`).

```mermaid
flowchart TD
    subgraph ClientApplications["Client Applications"]
        Store["Customer Storefront (Port 5173)"]
        AdminUI["Admin Dashboard (Port 5174)"]
    end

    subgraph APIGateway["Express.js API Layer (/api/v1)"]
        CORS["CORS & Security (Helmet, RateLimiter)"]
        AuthRouter["/api/v1/auth (Customer Routes)"]
        AdminAuthRouter["/api/v1/auth/admin (Admin Routes)"]
        AdminInvRouter["/api/v1/admin/invitations (Super Admin Routes)"]
    end

    subgraph SecurityMiddleware["Security & Middleware Layer"]
        AuthMid["authenticate (JWT Verification & Invalidation Check)"]
        RoleMid["authorize ('customer' | 'admin' | 'super_admin')"]
        RateMid["authLimiter & passwordResetLimiter"]
    end

    subgraph DataStorage["MongoDB Database (reham_bookstore)"]
        UsersCol[("users Collection")]
        InvitesCol[("admin_invitations Collection")]
    end

    Store --> CORS --> AuthRouter
    AdminUI --> CORS --> AdminAuthRouter
    AdminUI --> CORS --> AdminInvRouter

    AuthRouter --> RateMid --> UsersCol
    AdminAuthRouter --> RateMid --> UsersCol
    AdminAuthRouter --> InvitesCol
    AdminInvRouter --> AuthMid --> RoleMid --> InvitesCol
```

---

## 2. Token Lifecycle & JWT Implementation

### 2.1 Token Generation
- **Library**: `jsonwebtoken` (v9).
- **Payload**: Contains strictly the user ID (`id`) and authorized role (`role`):
  ```json
  {
    "id": "6740b...45a1",
    "role": "customer",
    "iat": 1795216300,
    "exp": 1795821100
  }
  ```
- **Lifespan**:
  - Default: `7d` (`JWT_EXPIRES_IN`).
  - Remember Me enabled: `30d` (`JWT_REMEMBER_EXPIRES_IN`).
- **Secret**: Configured via `JWT_SECRET` (minimum 32 characters, never committed).

### 2.2 Token Verification & Invalidation
The `authenticate` middleware guarantees:
1. **Signature & Expiration**: Verifies signature using `env.jwt.secret`.
2. **Account Existence**: Retrieves fresh user record from MongoDB by ID.
3. **Account Status**: Rejects deactivated accounts (`isActive === false`) with `403 Forbidden`.
4. **Password Change Invalidation**: Compares the token issuance timestamp (`iat`) against `user.passwordChangedAt`. If the password was changed *after* the token was issued, the token is instantly rejected with `401 Unauthorized`, forcing a re-login.

---

## 3. Customer Authentication Flow

### 3.1 Customer Registration (`POST /api/v1/auth/register`)
- **Inputs**: `fullName`, `email`, `phone`, `password`.
- **Validation**:
  - `fullName`: Minimum 3 characters, max 100 characters.
  - `email`: Normalized (`trim()`, `toLowerCase()`), validated against standard email regex.
  - `phone`: Normalized using Egyptian phone helper (`010`, `011`, `012`, `015` followed by 8 digits).
  - `password`: Minimum 6 characters.
- **Security Rule — Privilege Escalation Prevention**:
  - The `role` field in the request body is **strictly discarded**.
  - All accounts created through this endpoint are explicitly set to `role = 'customer'`.
- **Duplicate Prevention**:
  - Checks for existing `email` (returns `409 Conflict`).
  - Checks for existing `phone` (returns `409 Conflict`).
- **Response**: Returns HTTP `201 Created` with signed JWT token and sanitized user document (password and reset hashes omitted).

### 3.2 Customer Login (`POST /api/v1/auth/login`)
- **Inputs**: `emailOrPhone`, `password`, `rememberMe`.
- **Flexible Identifier Lookup**:
  - If `emailOrPhone` contains `@`, queries `{ email: identifier.toLowerCase() }`.
  - Otherwise, normalizes phone and queries `{ phone: normalizedPhone }`.
- **Password Verification**:
  - Queries `User` with `.select('+password')`.
  - Verifies using `bcrypt.compare(candidatePassword, user.password)`.
- **Last Login**: Updates `lastLoginAt = new Date()`.
- **Response**: Returns HTTP `200 OK` with token and user object.

### 3.3 Customer Profile Management
- `GET /api/v1/auth/me`: Retrieves current authenticated profile (requires `Bearer` token).
- `PUT /api/v1/auth/profile`: Updates `fullName`, `phone`, and `defaultShippingAddress`.
- `PUT /api/v1/auth/change-password`: Verifies `currentPassword`, updates `password`, triggers bcrypt hashing, and updates `passwordChangedAt` to invalidate prior tokens.
- `POST /api/v1/auth/logout`: Graceful client-side session termination.

---

## 4. Admin Authentication & Restricted Invitations Flow

### 4.1 Admin Login (`POST /api/v1/auth/admin/login`)
- **Inputs**: `email`, `password`, `rememberMe`.
- **Customer Account Collision Check**:
  - If the account exists but has `role === 'customer'`, the backend returns:
    ```json
    {
      "status": "fail",
      "statusCode": 403,
      "isCustomerRejection": true,
      "message": "هذا البريد مسجل كحساب عميل (Customer). ليس لديك صلاحيات الدخول إلى لوحة إدارة متجر ريهام."
    }
    ```
    This matches the specific collision detection in `AdminLoginPage.jsx`.
- **Role Enforcement**: Only users with `role` equal to `admin` or `super_admin` are permitted.
- **Response**: Returns HTTP `200 OK` with administrative token and admin user profile.

### 4.2 Admin Registration via Invitation (`POST /api/v1/auth/admin/register`)
- **Inputs**: `fullName`, `email`, `password`, `inviteCode`.
- **Cryptographic Hash Verification**:
  - The submitted `inviteCode` is trimmed, converted to uppercase, and hashed via SHA-256:
    $$\text{codeHash} = \text{SHA-256}(\text{rawCode})$$
- **Atomic Concurrency Guard**:
  - To prevent concurrent race conditions (where multiple requests might attempt to use an invitation whose usage limit is 1), the backend uses an atomic `findOneAndUpdate` operation:
    ```javascript
    const invitation = await AdminInvitation.findOneAndUpdate(
      {
        codeHash,
        isActive: true,
        expiresAt: { $gt: new Date() },
        $expr: { $lt: ['$timesUsed', '$usageLimit'] }
      },
      {
        $inc: { timesUsed: 1 }
      },
      { new: true }
    );
    ```
  - If no document is modified, the backend diagnoses whether the code was not found, deactivated, expired, or had its usage limit exhausted, returning a descriptive `400 Bad Request` or `403 Forbidden`.
- **Strict Role Assignment**:
  - The new admin user inherits `role = invitation.assignedRole` (which in our schema is strictly `'admin'`).
  - Registration as `super_admin` via public invitation is strictly blocked.
- **Rollback Protection**:
  - If user creation fails after incrementing `timesUsed` (e.g. database disconnect), the increment is automatically rolled back.

### 4.3 Live Invitation Verification (`POST /api/v1/auth/admin/verify-invite`)
- Allows the Admin frontend registration form to check whether an invitation code is valid and retrieve the assigned `department` before submitting the registration form.

---

## 5. Super Admin Bootstrap & Invitation Management

### 5.1 Super Admin Security Architecture
- Super Admins are the highest authority in the bookstore system.
- **No Public Registration**: There is no public endpoint to create or register a Super Admin.
- **Secure Bootstrap**: Super Admin creation is strictly handled by the offline bootstrap script:
  ```bash
  npm run bootstrap:super-admin
  ```
- **Guards in Bootstrap**:
  - Refuses to run if any Super Admin account already exists.
  - Requires credentials via secure environment variables (`SUPER_ADMIN_EMAIL`, `SUPER_ADMIN_PASSWORD`).
  - Validates password complexity (minimum 10 characters, mixed case, numbers, special characters).
  - Uses bcrypt salt rounds 12.

### 5.2 Super Admin Invitation Management API (`/api/v1/admin/invitations`)
Only authenticated users with `role === 'super_admin'` can access these endpoints:
- `POST /api/v1/admin/invitations`:
  - Creates a new admin invitation code.
  - Generates a cryptographically random uppercase code (e.g., `REHAM-A8F2-3C19`).
  - Hashes the code with SHA-256 and stores only the hash in MongoDB.
  - **Single-Reveal Security**: The plain text code is returned **strictly once** in the response JSON to the Super Admin. It is never stored in plaintext and cannot be retrieved again.
- `GET /api/v1/admin/invitations`:
  - Lists all invitations, populated with the creator's name and department.
- `PATCH /api/v1/admin/invitations/:id/revoke`:
  - Deactivates an invitation (`isActive = false`).

---

## 6. Password Recovery Architecture

### 6.1 Cryptographic OTP Flow
```mermaid
sequenceDiagram
    autonumber
    actor User as User / Admin
    participant API as Backend (/api/v1/auth)
    participant DB as MongoDB Atlas
    participant Notif as Notification Service

    User->>API: POST /forgot-password { emailOrPhone }
    API->>DB: Find active user
    alt User Found
        API->>API: Generate 6-digit cryptographic OTP
        API->>API: Compute SHA-256 hash of OTP
        API->>DB: Save codeHash, expiresAt (15m), attempts (0)
        API->>Notif: sendPasswordResetOtp(to, channel, otp)
    end
    API-->>User: 200 OK (Generic success to prevent user enumeration)

    User->>API: POST /reset-password { emailOrPhone, code, newPassword }
    API->>DB: Find user + select codeHash
    API->>API: Verify expiration (<= 15 mins) & attempts (< 5)
    API->>API: Compare SHA-256(code) === stored codeHash
    alt Code Matches
        API->>DB: Update password (triggers bcrypt hash)
        API->>DB: Update passwordChangedAt = now - 1s
        API->>DB: Clear reset fields (codeHash: null, attempts: 0)
        API-->>User: 200 OK + New JWT Token
    else Mismatch
        API->>DB: Increment attempts (+1)
        API-->>User: 400 Bad Request (Invalid code)
    end
```

### 6.2 Anti-Enumeration Protection
- When `/forgot-password` is invoked, the backend always responds with HTTP `200 OK` and the message:
  *"إذا كان الحساب مسجلاً لدينا، فسيتم إرسال كود التحقق لاستعادة كلمة المرور / If an account with this identifier exists, a reset code has been sent."*
- This prevents malicious actors from discovering whether an email or phone number is registered.
- In `development` mode only, the OTP code is logged to the server console and returned in a `code` field to enable seamless frontend testing.

### 6.3 Notification Service Interface (`notification.service.js`)
- Provides clean abstraction for multi-channel dispatch:
  - **Email (SMTP)**: Ready for configuration via `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`.
  - **SMS**: Ready for Egyptian SMS Gateway integration via `SMS_API_KEY`.
  - **Development Mode**: Logs cleanly to console without pretending external delivery occurred.

---

## 7. Middleware & Rate Limiting

| Middleware | File Path | Functionality |
| :--- | :--- | :--- |
| `authenticate` | `src/middlewares/auth.js` | Validates `Bearer <token>`, verifies signature/expiration, checks account active status, and validates token issuance against `passwordChangedAt`. |
| `authorize(...roles)` | `src/middlewares/auth.js` | Enforces RBAC permissions (`customer`, `admin`, `super_admin`). Returns `403 Forbidden` if unauthorized. |
| `validate(schemaFn)` | `src/middlewares/validate.js` | Executes request body validation before controllers run. Returns `400 Bad Request` with descriptive errors. |
| `apiRateLimiter` | `src/middlewares/rateLimiter.js` | Global limiter for `/api`: 1000 requests per 15 minutes. |
| `authLimiter` | `src/middlewares/rateLimiter.js` | Strict limiter for login/register: 20 requests per 15 minutes per IP to prevent brute-force attacks. |
| `passwordResetLimiter` | `src/middlewares/rateLimiter.js` | Strict limiter for password recovery: 5 requests per 15 minutes per IP to prevent OTP flooding. |

---

## 8. Complete API Reference

Base URL: `http://localhost:5000/api/v1`  
Interactive Swagger UI: `http://localhost:5000/api/v1/docs`

### 8.1 Customer Store Authentication (`/api/v1/auth`)

| Method | Endpoint | Access | Rate Limit | Description |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | Public | `authLimiter` | Registers a customer account (`role = customer` enforced). |
| `POST` | `/auth/login` | Public | `authLimiter` | Authenticates customer via email or Egyptian mobile number. |
| `GET` | `/auth/me` | Authenticated | Standard | Returns current authenticated user profile. |
| `POST` | `/auth/logout` | Authenticated | Standard | Terminates authenticated session. |
| `POST` | `/auth/forgot-password` | Public | `passwordResetLimiter` | Issues 6-digit OTP code for password recovery. |
| `POST` | `/auth/reset-password` | Public | `passwordResetLimiter` | Verifies OTP code and sets new password. |
| `PUT` | `/auth/change-password` | Authenticated | Standard | Updates password while logged in; invalidates old tokens. |
| `PUT` | `/auth/profile` | Authenticated | Standard | Updates full name, mobile number, and shipping address. |

### 8.2 Admin Dashboard Authentication (`/api/v1/auth/admin` & `/api/v1/admin/auth`)

| Method | Endpoint | Access | Rate Limit | Description |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/auth/admin/login` | Public | `authLimiter` | Authenticates admin; strictly rejects customer accounts (`isCustomerRejection: true`). |
| `POST` | `/auth/admin/register` | Public | `authLimiter` | Registers admin using authorized invitation code. |
| `POST` | `/auth/admin/verify-invite` | Public | Standard | Validates invitation code and returns department. |
| `GET` | `/auth/admin/me` | Admin / Super Admin | Standard | Returns authenticated admin profile. |
| `POST` | `/auth/admin/logout` | Authenticated | Standard | Admin session logout. |
| `POST` | `/auth/admin/forgot-password` | Public | `passwordResetLimiter` | Admin password recovery initiation. |
| `POST` | `/auth/admin/reset-password` | Public | `passwordResetLimiter` | Admin password reset with verification code. |

### 8.3 Admin Invitations Management (`/api/v1/admin/invitations`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/admin/invitations` | Super Admin | Creates invitation code; displays plaintext code once. |
| `GET` | `/admin/invitations` | Super Admin | Lists all invitations with usage metrics and creator info. |
| `PATCH` | `/admin/invitations/:id/revoke` | Super Admin | Deactivates an active invitation code. |

---

## 9. Environment Variables Configuration

| Variable | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `PORT` | Number | `5000` | Backend Express server listening port. |
| `NODE_ENV` | String | `development` | Runtime environment (`development`, `production`, `test`). |
| `MONGODB_URI` | String | Required | MongoDB Atlas or local connection string targeting `reham_bookstore`. |
| `CORS_ORIGIN` | String | `http://localhost:5173,http://localhost:5174` | Allowed frontend origins. |
| `JWT_SECRET` | String | Min 32 chars | Secret key for signing and verifying JWT tokens. |
| `JWT_EXPIRES_IN` | String | `7d` | Default JWT token expiration time. |
| `JWT_REMEMBER_EXPIRES_IN` | String | `30d` | JWT token expiration when `rememberMe` is selected. |
| `JWT_RESET_EXPIRES_MINUTES` | Number | `15` | Password reset OTP expiration window in minutes. |
| `RATE_LIMIT_WINDOW_MS` | Number | `900000` (15m) | Global rate limiter window in milliseconds. |
| `RATE_LIMIT_MAX` | Number | `1000` | Max requests per global window. |

---

## 10. Automated Test Results

The backend includes a dedicated end-to-end integration test suite (`npm run test:auth`) verifying real HTTP requests against live MongoDB Atlas:

```text
==============================================================
 Phase 4 Verification: Authentication & Authorization Tests
==============================================================

[MongoDB] Connected successfully to host: cluster0.kahgcau.mongodb.net, database: reham_bookstore

--- 1. Customer Authentication Tests ---
✅ PASS: 1. Customer: Valid registration returns 201, JWT token, and customer role
✅ PASS: 2. Customer: Duplicate email is rejected with 409 Conflict
✅ PASS: 3. Customer: Duplicate phone is rejected with 409 Conflict
✅ PASS: 4. Customer: Privilege escalation prevented (role body parameter ignored)
✅ PASS: 5. Customer: Invalid credentials returns 401 Unauthorized
✅ PASS: 6. Customer: Successful login using email returns 200 and token
✅ PASS: 7. Customer: Successful login using phone number returns 200 and token
✅ PASS: 8. Customer: GET /api/v1/auth/me returns authenticated customer profile

--- 2. Admin Authentication & Invitations Tests ---
✅ PASS: 9. Admin: Valid invitation registration returns 201 and assigns admin role
✅ PASS: 10. Admin: Non-existent invitation code is rejected with 400
✅ PASS: 11. Admin: Expired invitation code is rejected with 400
✅ PASS: 12. Admin: Exhausted invitation code is rejected (atomic limit enforcement)
✅ PASS: 13. Admin: Successful login returns 200, admin role, and token
✅ PASS: 14. Authorization: Customer token rejected from admin routes with 403 Forbidden
✅ PASS: 15. Admin Login: Customer credentials trigger 403 with isCustomerRejection: true
✅ PASS: 16. Authorization: Regular admin rejected from Super Admin-only routes with 403
✅ PASS: 17. Super Admin: Can create invitations and receive plainCode strictly once

--- 3. Security & Token Verification Tests ---
✅ PASS: 18. Security: Protected route rejects missing token with 401
✅ PASS: 19. Security: Protected route rejects malformed/tampered token with 401
✅ PASS: 20. Security: Expired token is rejected with 401
✅ PASS: 21. Security: Password reset flow, OTP verification, and old token invalidation
✅ PASS: 22. Security: Expired reset code is strictly rejected with 400

--- Cleaning Up Isolated Test Data ---
Cleaned up 4 test users and 3 test invitations.
[MongoDB] Connection disconnected.

==============================================================
 Test Summary: 22 PASSED | 0 FAILED
==============================================================
```

### Model Integrity Check
```bash
npm run verify:models
# Output: Summary: 13 PASSED | 0 FAILED | 0 SKIPPED
```
All Phase 3 data models, compound indexes, and seed idempotency checks remain 100% compliant.


---

## Production SMTP Email Delivery (Phase 14A)
- Customer (`POST /api/v1/auth/forgot-password`) and Admin (`POST /api/v1/auth/admin/forgot-password`) password recovery dispatch localized Arabic/English OTP emails via **Nodemailer** (`notification.service.js`).
- Required `.env` variables: `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`.
- In `NODE_ENV=production`, OTPs are never logged to console and failed deliveries clear `passwordReset` and return `503 Service Unavailable`. See [SMTP_DELIVERY_REPORT.md](./SMTP_DELIVERY_REPORT.md).
