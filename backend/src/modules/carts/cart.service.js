import { Cart } from './cart.model.js';
import { Product } from '../products/product.model.js';
import { Coupon } from '../coupons/coupon.model.js';
import { couponService } from '../coupons/coupon.service.js';
import { serializeStoreProduct } from '../products/product.serializer.js';
import { roundCurrency } from '../../utils/validators.js';
import { AppError } from '../../utils/AppError.js';
import { isValidObjectId } from './cart.validation.js';

const CART_POPULATE_OPTIONS = [
  {
    path: 'items.product',
    populate: {
      path: 'category',
      select: 'name code slug'
    }
  },
  {
    path: 'appliedCoupon'
  }
];

/**
 * Format Cart document into Store-compatible response with backend-calculated pricing
 */
export const formatCartResponse = (cartDoc) => {
  if (!cartDoc) {
    return {
      id: null,
      user: null,
      items: [],
      totalItems: 0,
      distinctItems: 0,
      subtotal: 0,
      currency: 'EGP',
      hasUnavailableItems: false,
      updatedAt: new Date()
    };
  }

  const rawItems = Array.isArray(cartDoc.items) ? cartDoc.items : [];
  let totalItems = 0;
  let subtotal = 0;
  let hasUnavailableItems = false;

  const formattedItems = rawItems.map((item) => {
    const productDoc = item.product && typeof item.product === 'object' ? item.product : null;

    if (!productDoc) {
      hasUnavailableItems = true;
      return {
        productId: item.product ? String(item.product) : null,
        product: null,
        quantity: item.quantity,
        unitPrice: 0,
        oldPrice: null,
        itemSubtotal: 0,
        isAvailable: false,
        availabilityStatus: 'deleted',
        availabilityMessage: 'هذا المنتج لم يعد متوفراً / Product no longer exists',
        addedAt: item.addedAt
      };
    }

    const serialized = serializeStoreProduct(productDoc);
    const isActive = productDoc.status === 'active';
    const trackInventory = productDoc.trackInventory !== false;
    const stockQuantity = productDoc.stockQuantity ?? 0;
    const isInStock = !trackInventory || stockQuantity > 0;
    const hasEnoughStock = !trackInventory || stockQuantity >= item.quantity;
    const isAvailable = isActive && hasEnoughStock;

    let availabilityStatus = 'available';
    let availabilityMessage = '';

    if (!isActive) {
      availabilityStatus = 'unavailable';
      availabilityMessage = 'هذا المنتج غير متاح للبيع حالياً / Product is currently inactive';
      hasUnavailableItems = true;
    } else if (!isInStock) {
      availabilityStatus = 'out_of_stock';
      availabilityMessage = 'نفذت الكمية من المخزون / Product is out of stock';
      hasUnavailableItems = true;
    } else if (!hasEnoughStock) {
      availabilityStatus = 'insufficient_stock';
      availabilityMessage = `المتوفر في المخزون حالياً ${stockQuantity} فقط / Only ${stockQuantity} left in stock`;
      hasUnavailableItems = true;
    }

    const unitPrice = roundCurrency(serialized.price);
    const itemSubtotal = isActive ? roundCurrency(unitPrice * item.quantity) : 0;

    if (isActive) {
      totalItems += item.quantity;
      subtotal = roundCurrency(subtotal + itemSubtotal);
    }

    return {
      productId: serialized.id,
      product: serialized,
      quantity: item.quantity,
      unitPrice,
      oldPrice: serialized.oldPrice,
      itemSubtotal,
      isAvailable,
      availabilityStatus,
      availabilityMessage,
      addedAt: item.addedAt
    };
  });

  return {
    id: cartDoc._id.toString(),
    user: cartDoc.user.toString(),
    items: formattedItems,
    totalItems,
    distinctItems: formattedItems.length,
    subtotal,
    discountAmount: 0,
    totalAfterDiscount: subtotal,
    coupon: null,
    currency: 'EGP',
    hasUnavailableItems,
    updatedAt: cartDoc.updatedAt
  };
};

class CartService {
  /**
   * Format cart and revalidate any appliedCoupon against current cart items.
   * Automatically clears appliedCoupon if it became ineligible after cart mutations.
   */
  async buildCartResponseWithCoupon(cartDoc, userId) {
    const base = formatCartResponse(cartDoc);

    if (!cartDoc?.appliedCoupon) {
      return base;
    }

    const couponDoc =
      typeof cartDoc.appliedCoupon === 'object' && cartDoc.appliedCoupon.code
        ? cartDoc.appliedCoupon
        : await Coupon.findById(cartDoc.appliedCoupon);

    const activeLineItems = (cartDoc.items || [])
      .filter((item) => item.product && item.product.status === 'active')
      .map((item) => {
        const p = item.product;
        const hasDiscount = p.discountPrice !== null && p.discountPrice !== undefined && p.discountPrice < p.price;
        return {
          productId: p._id,
          categoryId: p.category?._id || p.category,
          unitPrice: roundCurrency(hasDiscount ? p.discountPrice : p.price),
          quantity: item.quantity
        };
      });

    try {
      const evalResult = await couponService.evaluateCoupon({
        coupon: couponDoc,
        lineItems: activeLineItems,
        userId
      });

      return {
        ...base,
        discountAmount: evalResult.discountAmount,
        totalAfterDiscount: roundCurrency(Math.max(0, base.subtotal - evalResult.discountAmount)),
        coupon: {
          id: couponDoc._id.toString(),
          code: couponDoc.code,
          description: couponDoc.description,
          discountType: couponDoc.discountType,
          discountValue: couponDoc.discountValue,
          maxDiscountAmount: couponDoc.maxDiscountAmount,
          minOrderAmount: couponDoc.minOrderAmount,
          discountAmount: evalResult.discountAmount,
          eligibleSubtotal: evalResult.eligibleSubtotal
        }
      };
    } catch {
      // Coupon became invalid (e.g., cart changed below minOrderAmount or expired) -> clear cleanly
      cartDoc.appliedCoupon = null;
      await cartDoc.save();
      return base;
    }
  }

  /**
   * Ensure a cart document exists for the customer and return it populated
   */
  async getOrCreateCartDoc(userId) {
    let cart = await Cart.findOne({ user: userId }).populate(CART_POPULATE_OPTIONS);
    if (!cart) {
      cart = await Cart.create({ user: userId, items: [] });
      cart = await Cart.findById(cart._id).populate(CART_POPULATE_OPTIONS);
    }
    return cart;
  }

  /**
   * Get authenticated customer's cart
   */
  async getCart(userId) {
    const cart = await this.getOrCreateCartDoc(userId);
    return this.buildCartResponseWithCoupon(cart, userId);
  }

  /**
   * Add a product to cart or increment quantity if already present
   */
  async addItemToCart(userId, productId, quantity = 1) {
    if (!isValidObjectId(String(productId))) {
      throw new AppError('معرف المنتج غير صالح / Invalid product ID', 400);
    }

    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100) {
      throw new AppError('الكمية يجب أن تكون رقماً صحيحاً بين 1 و 100 / Quantity must be an integer between 1 and 100', 400);
    }

    // 1. Validate product existence & active status
    const product = await Product.findById(productId);
    if (!product) {
      throw new AppError('المنتج غير موجود / Product not found', 404);
    }

    if (product.status !== 'active') {
      throw new AppError('عذراً، هذا المنتج غير متاح للبيع حالياً / Product is not available for sale', 400);
    }

    // 2. Get or create customer's cart
    let cart = await Cart.findOne({ user: userId });
    if (!cart) {
      cart = new Cart({ user: userId, items: [] });
    }

    const existingIndex = cart.items.findIndex(
      (item) => String(item.product) === String(product._id)
    );

    const newQuantity =
      existingIndex > -1 ? cart.items[existingIndex].quantity + quantity : quantity;

    if (newQuantity > 100) {
      throw new AppError('لا يمكن تجاوز 100 قطعة للمنتج الواحد / Quantity per item cannot exceed 100', 400);
    }

    // 3. Enforce inventory rules when trackInventory is true
    if (product.trackInventory !== false) {
      if (product.stockQuantity <= 0) {
        throw new AppError('عذراً، نفذت كمية هذا المنتج من المخزون / Product is currently out of stock', 400);
      }
      if (newQuantity > product.stockQuantity) {
        throw new AppError(
          `الكمية المطلوبة (${newQuantity}) تتجاوز المخزون المتاح (${product.stockQuantity}) / Requested quantity exceeds available stock`,
          400
        );
      }
    }

    // 4. Update or insert item
    if (existingIndex > -1) {
      cart.items[existingIndex].quantity = newQuantity;
    } else {
      if (cart.items.length >= 100) {
        throw new AppError('سلة المشتريات ممتلئة (الحد الأقصى 100 منتج مختلف) / Cart cannot exceed 100 distinct items', 400);
      }
      cart.items.push({
        product: product._id,
        quantity: newQuantity,
        addedAt: new Date()
      });
    }

    await cart.save();
    await cart.populate(CART_POPULATE_OPTIONS);
    return this.buildCartResponseWithCoupon(cart, userId);
  }

  /**
   * Update exact quantity of an existing cart item
   */
  async updateItemQuantity(userId, productId, quantity) {
    if (!isValidObjectId(String(productId))) {
      throw new AppError('معرف المنتج غير صالح / Invalid product ID', 400);
    }

    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100) {
      throw new AppError('الكمية يجب أن تكون رقماً صحيحاً بين 1 و 100 / Quantity must be an integer between 1 and 100', 400);
    }

    const cart = await Cart.findOne({ user: userId });
    if (!cart) {
      throw new AppError('سلة المشتريات غير موجودة / Cart not found', 404);
    }

    const itemIndex = cart.items.findIndex(
      (item) => String(item.product) === String(productId)
    );

    if (itemIndex === -1) {
      throw new AppError('المنتج غير موجود في سلة المشتريات / Product not found in cart', 404);
    }

    const product = await Product.findById(productId);
    if (!product) {
      throw new AppError('المنتج غير موجود / Product no longer exists', 404);
    }

    if (product.status !== 'active') {
      throw new AppError('هذا المنتج غير متاح للبيع حالياً / Product is currently inactive', 400);
    }

    if (product.trackInventory !== false) {
      if (quantity > product.stockQuantity) {
        throw new AppError(
          `الكمية المطلوبة (${quantity}) تتجاوز المخزون المتاح (${product.stockQuantity}) / Requested quantity exceeds available stock`,
          400
        );
      }
    }

    cart.items[itemIndex].quantity = quantity;
    await cart.save();
    await cart.populate(CART_POPULATE_OPTIONS);
    return this.buildCartResponseWithCoupon(cart, userId);
  }

  /**
   * Remove a specific product from cart
   */
  async removeItemFromCart(userId, productId) {
    if (!isValidObjectId(String(productId))) {
      throw new AppError('معرف المنتج غير صالح / Invalid product ID', 400);
    }

    const cart = await Cart.findOne({ user: userId });
    if (!cart) {
      throw new AppError('سلة المشتريات غير موجودة / Cart not found', 404);
    }

    const initialLength = cart.items.length;
    cart.items = cart.items.filter((item) => String(item.product) !== String(productId));

    if (cart.items.length === initialLength) {
      throw new AppError('المنتج غير موجود في سلة المشتريات / Product not found in cart', 404);
    }

    await cart.save();
    await cart.populate(CART_POPULATE_OPTIONS);
    return this.buildCartResponseWithCoupon(cart, userId);
  }

  /**
   * Apply a coupon code to the customer's cart without incrementing usage count
   */
  async applyCoupon(userId, rawCode) {
    const normalizedCode = String(rawCode || '').trim().toUpperCase();
    if (!normalizedCode) {
      throw new AppError('يرجى إدخال كود الخصم / Coupon code is required', 400);
    }

    const cart = await this.getOrCreateCartDoc(userId);
    if (!cart.items || cart.items.length === 0) {
      throw new AppError('لا يمكن تطبيق كود خصم على سلة فارغة / Cannot apply coupon to an empty cart', 400);
    }

    const coupon = await Coupon.findOne({ code: normalizedCode });
    const activeLineItems = cart.items
      .filter((item) => item.product && item.product.status === 'active')
      .map((item) => {
        const p = item.product;
        const hasDiscount = p.discountPrice !== null && p.discountPrice !== undefined && p.discountPrice < p.price;
        return {
          productId: p._id,
          categoryId: p.category?._id || p.category,
          unitPrice: roundCurrency(hasDiscount ? p.discountPrice : p.price),
          quantity: item.quantity
        };
      });

    // Throws AppError if invalid — leaves cart.appliedCoupon untouched
    await couponService.evaluateCoupon({
      coupon,
      lineItems: activeLineItems,
      userId
    });

    cart.appliedCoupon = coupon._id;
    await cart.save();
    await cart.populate(CART_POPULATE_OPTIONS);
    return this.buildCartResponseWithCoupon(cart, userId);
  }

  /**
   * Remove applied coupon from customer's cart
   */
  async removeCoupon(userId) {
    const cart = await this.getOrCreateCartDoc(userId);
    cart.appliedCoupon = null;
    await cart.save();
    await cart.populate(CART_POPULATE_OPTIONS);
    return this.buildCartResponseWithCoupon(cart, userId);
  }

  /**
   * Clear all items from customer's cart
   */
  async clearCart(userId) {
    let cart = await Cart.findOne({ user: userId });
    if (!cart) {
      cart = await Cart.create({ user: userId, items: [] });
    } else {
      cart.items = [];
      cart.appliedCoupon = null;
      await cart.save();
    }

    return formatCartResponse(cart);
  }
}

export const cartService = new CartService();
