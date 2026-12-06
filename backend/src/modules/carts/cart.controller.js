import { cartService } from './cart.service.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

/**
 * Customer: Get authenticated user's cart
 * GET /api/v1/cart
 */
export const getCart = asyncHandler(async (req, res) => {
  const cart = await cartService.getCart(req.user._id);

  res.status(200).json({
    status: 'success',
    data: {
      cart
    }
  });
});

/**
 * Customer: Add item to cart (or increment quantity)
 * POST /api/v1/cart/items
 */
export const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity = 1 } = req.body;
  const cart = await cartService.addItemToCart(req.user._id, productId, quantity);

  res.status(200).json({
    status: 'success',
    message: 'تمت إضافة المنتج إلى سلة المشتريات / Product added to cart',
    data: {
      cart
    }
  });
});

/**
 * Customer: Update item quantity in cart
 * PATCH /api/v1/cart/items/:productId
 */
export const updateCartItem = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const { quantity } = req.body;
  const cart = await cartService.updateItemQuantity(req.user._id, productId, quantity);

  res.status(200).json({
    status: 'success',
    message: 'تم تحديث الكمية بنجاح / Cart item quantity updated',
    data: {
      cart
    }
  });
});

/**
 * Customer: Remove item from cart
 * DELETE /api/v1/cart/items/:productId
 */
export const removeCartItem = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const cart = await cartService.removeItemFromCart(req.user._id, productId);

  res.status(200).json({
    status: 'success',
    message: 'تم حذف المنتج من سلة المشتريات / Product removed from cart',
    data: {
      cart
    }
  });
});

/**
 * Customer: Clear entire cart
 * DELETE /api/v1/cart
 */
export const clearCart = asyncHandler(async (req, res) => {
  const cart = await cartService.clearCart(req.user._id);

  res.status(200).json({
    status: 'success',
    message: 'تم تفريغ سلة المشتريات بالكامل / Cart cleared successfully',
    data: {
      cart
    }
  });
});
