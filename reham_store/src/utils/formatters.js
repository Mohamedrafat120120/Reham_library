/**
 * Utilities for formatting prices, discounts, dates, and order numbers
 */

/**
 * Format a number as Egyptian Pounds (ج.م)
 * @param {number} price
 * @returns {string}
 */
export const formatPrice = (price) => {
  if (price === undefined || price === null || isNaN(price)) return '0 ج.م';
  return `${Number(price).toLocaleString('ar-EG')} ج.م`;
};

/**
 * Calculate percentage discount between old price and current price
 * @param {number} oldPrice
 * @param {number} price
 * @returns {number}
 */
export const calculateDiscount = (oldPrice, price) => {
  if (!oldPrice || oldPrice <= price) return 0;
  return Math.round(((oldPrice - price) / oldPrice) * 100);
};

/**
 * Generate a unique, professional order reference ID
 * @returns {string} e.g. RHM-82914
 */
export const generateOrderId = () => {
  const randomNum = Math.floor(10000 + Math.random() * 90000);
  return `RHM-${randomNum}`;
};

/**
 * Format a timestamp into Arabic readable format
 * @param {Date|string} date
 * @returns {string}
 */
export const formatArabicDate = (date = new Date()) => {
  const d = new Date(date);
  return d.toLocaleDateString('ar-EG', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

/**
 * Truncate long strings with ellipsis
 * @param {string} str
 * @param {number} maxLen
 * @returns {string}
 */
export const truncateText = (str, maxLen = 100) => {
  if (!str || str.length <= maxLen) return str;
  return `${str.substring(0, maxLen)}...`;
};
