import crypto from 'crypto';
import { env } from '../config/env.js';

/**
 * Computes an HMAC-SHA256 digest of a raw OTP code using the server-side secret pepper.
 * 
 * Cryptographic Defense:
 * Because 6-digit numeric OTPs have a small keyspace (1,000,000 possibilities),
 * standard unsalted/unpeppered hashes can be cracked offline in milliseconds.
 * Using an HMAC keyed with the server-side JWT_SECRET ensures that an attacker
 * with read-only database dump access cannot brute-force the OTP offline without
 * possessing the server's environment secrets.
 *
 * @param {string|number} rawOtp - The 6-digit OTP code
 * @returns {string} 64-character lowercase hex digest
 */
export function hashOtpWithPepper(rawOtp) {
  if (!rawOtp) return '';
  return crypto
    .createHmac('sha256', env.jwt.secret)
    .update(String(rawOtp).trim())
    .digest('hex');
}
