import { wishlistService } from './wishlist.service.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

/**
 * Customer: Get authenticated user's wishlist
 * GET /api/v1/wishlist
 */
export const getWishlist = asyncHandler(async (req, res) => {
  const wishlist = await wishlistService.getWishlist(req.user._id);

  res.status(200).json({
    status: 'success',
    data: {
      wishlist
    }
  });
});

/**
 * Customer: Add product to wishlist
 * POST /api/v1/wishlist/items
 */
export const addToWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.body;
  const { wishlist, alreadyInWishlist } = await wishlistService.addItemToWishlist(
    req.user._id,
    productId
  );

  res.status(200).json({
    status: 'success',
    message: alreadyInWishlist
      ? 'المنتج موجود بالفعل في قائمة المفضلة / Product is already in wishlist'
      : 'تمت إضافة المنتج إلى قائمة المفضلة / Product added to wishlist',
    alreadyInWishlist,
    data: {
      wishlist
    }
  });
});

/**
 * Customer: Remove product from wishlist
 * DELETE /api/v1/wishlist/items/:productId
 */
export const removeWishlistItem = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const wishlist = await wishlistService.removeItemFromWishlist(req.user._id, productId);

  res.status(200).json({
    status: 'success',
    message: 'تمت إزالة المنتج من قائمة المفضلة / Product removed from wishlist',
    data: {
      wishlist
    }
  });
});

/**
 * Customer: Clear entire wishlist
 * DELETE /api/v1/wishlist
 */
export const clearWishlist = asyncHandler(async (req, res) => {
  const wishlist = await wishlistService.clearWishlist(req.user._id);

  res.status(200).json({
    status: 'success',
    message: 'تم تفريغ قائمة المفضلة بالكامل / Wishlist cleared successfully',
    data: {
      wishlist
    }
  });
});

/**
 * Customer: Move product from wishlist to shopping cart
 * POST /api/v1/wishlist/items/:productId/move-to-cart
 */
export const moveWishlistItemToCart = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const quantity = req.body?.quantity ?? 1;

  const { cart, wishlist } = await wishlistService.moveItemToCart(
    req.user._id,
    productId,
    quantity
  );

  res.status(200).json({
    status: 'success',
    message: 'تم نقل المنتج إلى سلة المشتريات بنجاح / Product moved to cart successfully',
    data: {
      cart,
      wishlist
    }
  });
});
