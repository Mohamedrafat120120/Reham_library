import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';
import { RevokedToken } from '../modules/auth/revokedToken.model.js';

/**
 * Signs a JSON Web Token for an authenticated user.
 * Payload contains strictly user ID and authorized role.
 *
 * @param {Object} user - User document or object with _id and role
 * @param {Object} [options] - Optional overrides (e.g. expiresIn)
 * @returns {string} Signed JWT
 */
export const signToken = (user, options = {}) => {
  if (!user || !user._id || !user.role) {
    throw new AppError('Cannot generate token: user ID and role are required', 500);
  }

  const payload = {
    id: user._id.toString(),
    role: user.role
  };

  const expiresIn = options.expiresIn || (options.rememberMe ? env.jwt.rememberMeExpiresIn : env.jwt.expiresIn);

  return jwt.sign(payload, env.jwt.secret, {
    expiresIn
  });
};

/**
 * Synchronously or asynchronously verifies a JWT signature and expiration.
 *
 * @param {string} token
 * @returns {Object} Decoded payload
 */
export const verifyToken = (token) => {
  return jwt.verify(token, env.jwt.secret);
};

/**
 * Decodes a token without verifying signature.
 *
 * @param {string} token
 * @returns {Object|null}
 */
export const decodeToken = (token) => {
  return jwt.decode(token);
};

/**
 * Revokes a JWT token server-side (e.g. on logout)
 *
 * @param {string} token - The raw JWT token string
 */
export const revokeToken = async (token) => {
  if (!token || typeof token !== 'string') return;
  const decoded = decodeToken(token);
  // Default to 7 days if exp claim is absent
  const expiresAt = decoded && decoded.exp ? new Date(decoded.exp * 1000) : new Date(Date.now() + 7 * 86400000);
  const tokenHash = crypto.createHash('sha256').update(token.trim()).digest('hex');

  try {
    await RevokedToken.create({ tokenHash, expiresAt });
  } catch (err) {
    // If token already revoked (duplicate key), ignore safely
    if (err.code !== 11000) {
      console.warn('[TokenService] Error revoking token:', err.message);
    }
  }
};

/**
 * Checks whether a token has been explicitly revoked
 *
 * @param {string} token
 * @returns {Promise<boolean>}
 */
export const isTokenRevoked = async (token) => {
  if (!token || typeof token !== 'string') return false;
  const tokenHash = crypto.createHash('sha256').update(token.trim()).digest('hex');
  return Boolean(await RevokedToken.exists({ tokenHash }));
};

