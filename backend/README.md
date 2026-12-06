# Reham Bookstore Unified Backend (مكتبة ريهام)

A unified RESTful API backend engineered in Node.js (ES Modules) and Express.js with MongoDB and Mongoose, serving both the **Reham Bookstore Customer Storefront** (`http://localhost:5173`) and the **Reham Admin Panel** (`http://localhost:5174`).

---

## 🛠 Features (Phase 1 Foundation)

- **Runtime & Architecture:** Node.js (v24+) with Native ES Modules (`"type": "module"`).
- **Web Framework:** Express.js 4.x with centralized configuration and trust proxy support.
- **Database Layer:** MongoDB with Mongoose ODM (lifecycle listeners, auto-reconnection, and status inspector).
- **Security & Headers:**
  - `helmet` security middleware configured for cross-origin assets.
  - Granular `cors` whitelist supporting Storefront (port 5173) and Admin Panel (port 5174).
  - Rate limiting via `express-rate-limit` (1000 requests per 15 minutes window).
- **HTTP Request Logging:** `morgan` (dev and combined format in production).
- **Centralized Error Handling:**
  - Custom `AppError` class with operational flags.
  - Automatic handling of Mongoose CastError, ValidationError, Duplicate Key (code 11000), and JWT errors.
  - Standardized JSON responses for 404s and internal errors.
- **API Versioning:** Structured under `/api/v1`.
- **System Health Check:** `/api/v1/health` providing real-time uptime, environment, and MongoDB connection status.
- **Interactive Documentation:** Swagger UI configured via OpenAPI 3.0 at `/api/v1/docs`.

---

## 📁 Directory Structure

```text
backend/
├── .env                  # Local environment configuration
├── .env.example          # Environment template
├── .gitignore            # Git exclusion rules
├── package.json          # Project metadata & dependencies
├── README.md             # Project documentation
└── src/
    ├── app.js            # Express app configuration & middleware pipeline
    ├── server.js         # Entry point & graceful shutdown lifecycle
    ├── config/
    │   ├── database.js   # Mongoose connection & connection state helper
    │   ├── env.js        # Environment validation & configuration
    │   └── swagger.js    # OpenAPI 3.0 spec & Swagger UI mount
    ├── middlewares/
    │   ├── cors.js       # Dynamic multi-origin CORS middleware
    │   ├── errorHandler.js # 404 & global centralized error handlers
    │   └── rateLimiter.js # Express rate limiting middleware
    ├── routes/
    │   └── v1/
    │       ├── healthRoutes.js # Real-time system health endpoint
    │       └── index.js        # Version 1 root router
    └── utils/
        ├── AppError.js     # Custom operational error class
        └── asyncHandler.js # Async route wrapper
```

---

## 🚀 Getting Started

### 1. Prerequisites
- **Node.js** v18+ (tested with v24.18.0)
- **MongoDB** running locally on `localhost:27017` or a remote MongoDB Atlas URI.

### 2. Installation
Navigate to the `backend` directory:
```bash
cd backend
npm install
```

### 3. Environment Variables
Create or verify `.env` file based on `.env.example`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/reham_bookstore
CORS_ORIGIN=http://localhost:5173,http://localhost:5174
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=1000
```

### 4. Running the Server

#### Development Mode (with hot-reload):
```bash
npm run dev
```

#### Production Mode:
```bash
npm start
```

---

## 🌐 Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/` | API Welcome & Metadata |
| `GET` | `/api/v1` | Version 1 Overview |
| `GET` | `/api/v1/health` | Health check & MongoDB status |
| `GET` | `/health` | Health check shortcut |
| `GET` | `/api/v1/docs` | Interactive Swagger UI Documentation |
| `GET` | `/docs` | Swagger UI shortcut |
| `GET` | `/api/v1/docs.json` | Raw OpenAPI 3.0 JSON specification |
