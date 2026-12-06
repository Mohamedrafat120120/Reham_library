import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from backend root
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

/**
 * Redacts username/password from a MongoDB URI so credentials are never logged.
 */
export function redactMongoUri(uri = '') {
  if (!uri || typeof uri !== 'string') return '(not configured)';
  return uri.replace(/(mongodb(?:\+srv)?:\/\/)([^:@/]+):([^@/]+)@/i, '$1***:***@');
}

const nodeEnv = process.env.NODE_ENV || 'development';
const isProduction = nodeEnv === 'production';

const corsOriginsRaw = process.env.CORS_ORIGIN;
if (isProduction && (!corsOriginsRaw || corsOriginsRaw.includes('localhost'))) {
  throw new Error('[ENV] Fatal: CORS_ORIGIN must be explicitly set to production origins (without localhost) when NODE_ENV=production.');
}

const corsOrigins = (corsOriginsRaw || 'http://localhost:5173,http://localhost:5174')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

// Standardized on MONGODB_URI (with backward-compatible fallback to MONGO_URI if set)
const mongodbUri =
  (process.env.MONGODB_URI || process.env.MONGO_URI || '').trim() ||
  (isProduction ? '' : 'mongodb://localhost:27017/reham_bookstore');

if (isProduction && (!mongodbUri || mongodbUri.includes('localhost') || mongodbUri.includes('127.0.0.1'))) {
  throw new Error('[ENV] Fatal: Production MONGODB_URI must point to a remote MongoDB Atlas cluster.');
}

const jwtSecret = process.env.JWT_SECRET || (isProduction ? '' : 'reham-bookstore-jwt-secure-default-key-2026-min32chars');
if (isProduction && (!jwtSecret || jwtSecret.length < 32 || jwtSecret.includes('default-key'))) {
  throw new Error('[ENV] Fatal: JWT_SECRET must be at least 32 characters and not a default value in production.');
}

export const env = {
  port: parseInt(process.env.PORT || '5000', 10),
  nodeEnv,
  mongodbUri,
  mongodbUriRedacted: redactMongoUri(mongodbUri),
  corsOrigins,
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10), // 15 mins default
    max: parseInt(process.env.RATE_LIMIT_MAX || '1000', 10)
  },
  jwt: {
    secret: jwtSecret,
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    rememberMeExpiresIn: process.env.JWT_REMEMBER_EXPIRES_IN || '30d',
    resetExpiresMinutes: parseInt(process.env.JWT_RESET_EXPIRES_MINUTES || '15', 10)
  },
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.SMTP_FROM || ''
  },
  auth: {
    maxResetAttempts: 5,
    bcryptSaltRounds: 12
  }
};
