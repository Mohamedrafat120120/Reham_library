import mongoose from 'mongoose';

/**
 * RevokedToken Schema
 * 
 * Stores explicitly revoked JWT tokens (e.g. upon user logout).
 * Features an automatic MongoDB TTL index that purges expired tokens
 * once their natural JWT exp timestamp is reached.
 */
const revokedTokenSchema = new mongoose.Schema(
  {
    tokenHash: {
      type: String,
      required: [true, 'Token hash is required for revocation'],
      unique: true,
      index: true
    },
    expiresAt: {
      type: Date,
      required: [true, 'Token expiration date is required for TTL purging'],
      expires: 0 // MongoDB TTL index automatically removes expired documents!
    }
  },
  {
    collection: 'revoked_tokens',
    timestamps: true
  }
);

export const RevokedToken =
  mongoose.models.RevokedToken || mongoose.model('RevokedToken', revokedTokenSchema);

export default RevokedToken;
