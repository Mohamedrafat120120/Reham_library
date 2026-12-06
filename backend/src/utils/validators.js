/**
 * Pure Schema Validation & Normalization Utilities
 * Shared across Mongoose models (stateless, no business logic).
 */

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const EGYPTIAN_PHONE_REGEX = /^01[0125][0-9]{8}$/;

export const SHA256_HEX_REGEX = /^[a-f0-9]{64}$/;

export const URL_OR_PATH_REGEX = /^(https?:\/\/[^\s/$.?#].[^\s]*|\/[^\s]*)$/i;

/**
 * Normalize Egyptian mobile numbers:
 * - Strips spaces, hyphens, parentheses
 * - Converts +201... / 00201... / 201... -> 01...
 * - Returns undefined for blank values so sparse/partial unique indexes ignore them
 */
export const normalizeEgyptianPhone = (value) => {
  if (value === null || value === undefined) return undefined;
  let cleaned = String(value).replace(/[\s\-()]/g, '').trim();
  if (!cleaned) return undefined;

  if (cleaned.startsWith('+20')) {
    cleaned = `0${cleaned.slice(3)}`;
  } else if (cleaned.startsWith('0020')) {
    cleaned = `0${cleaned.slice(4)}`;
  } else if (cleaned.startsWith('20') && cleaned.length === 12) {
    cleaned = `0${cleaned.slice(2)}`;
  }

  return cleaned;
};

export const isValidEgyptianPhone = (value) => {
  if (!value) return false;
  return EGYPTIAN_PHONE_REGEX.test(value);
};

export const isValidUrlOrPath = (value) => {
  if (typeof value !== 'string') return false;
  return URL_OR_PATH_REGEX.test(value.trim());
};

export const isInteger = (value) => Number.isInteger(value);

export const roundCurrency = (value) => {
  if (typeof value !== 'number' || Number.isNaN(value)) return value;
  return Math.round(value * 100) / 100;
};
