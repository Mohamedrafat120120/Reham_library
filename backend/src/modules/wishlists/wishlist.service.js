import { Wishlist } from './wishlist.model.js';
import { Product } from '../products/product.model.js';
import { serializeStoreProduct } from '../products/product.serializer.js';
import { cartService } from '../carts/cart.service.js';
import { isValidObjectId } from '../carts/cart.validation.js';
import { AppError } from '../../utils/AppError.js';

const WISHLIST_POPULATE_OPTIONS = {
  path: 'items.product',
  populate: {
    path: 'category',
    select: 'name code slug'
  }
};

/**
 * Format Wishlist document with Store-compatible Product serializer
 * Safely handles deleted or inactive products.
 */
export const formatWishlistResponse = (wishlistDoc) => {
  if (!wishlistDoc) {
    return {
      id: null,
      user: null,
      items: [],
      totalWishlist: 0,
      updatedAt: new Date()
    };
  }

  const rawItems = Array.isArray(wishlistDoc.items) ? wishlistDoc.items : [];

  const formattedItems = rawItems
    .filter((item) => item.product && typeof item.product === 'object')
    .map((item) => {
      const productDoc = item.product;
      const serialized = serializeStoreProduct(productDoc);
      const isAvailable = productDoc.status === 'active';

      return {
        ...serialized,
        productId: serialized.id,
        isAvailable,
        status: productDoc.status,
        addedAt: item.addedAt
      };
    });

  return {
    id: wishlistDoc._id.toString(),
    user: wishlistDoc.user.toString(),
    items: formattedItems,
    totalWishlist: formattedItems.length,
    updatedAt: wishlistDoc.updatedAt
  };
};

class WishlistService {
  /**
   * Ensure a wishlist document exists for the customer and return it populated
   */
  async getOrCreateWishlistDoc(userId) {
    let wishlist = await Wishlist.findOne({ user: userId }).populate(WISHLIST_POPULATE_OPTIONS);
    if (!wishlist) {
      wishlist = await Wishlist.create({ user: userId, items: [] });
      wishlist = await Wishlist.findById(wishlist._id).populate(WISHLIST_POPULATE_OPTIONS);
    }
    return wishlist;
  }

  /**
   * Retrieve authenticated customer's wishlist
   */
  async getWishlist(userId) {
    const wishlist = await this.getOrCreateWishlistDoc(userId);
    return formatWishlistResponse(wishlist);
  }

  /**
   * Add a product to wishlist (idempotent, prevents duplicates)
   */
  async addItemToWishlist(userId, productId) {
    if (!isValidObjectId(String(productId))) {
      throw new AppError('معرف المنتج غير صالح / Invalid product ID', 400);
    }

    const product = await Product.findById(productId);
    if (!product) {
      throw new AppError('المنتج غير موجود / Product not found', 404);
    }

    if (product.status !== 'active') {
      throw new AppError('هذا المنتج غير متاح حالياً / Product is not active', 400);
    }

    let wishlist = await Wishlist.findOne({ user: userId });
    if (!wishlist) {
      wishlist = new Wishlist({ user: userId, items: [] });
    }

    const alreadyExists = wishlist.items.some(
      (item) => String(item.product) === String(product._id)
    );

    if (!alreadyExists) {
      wishlist.items.push({
        product: product._id,
        addedAt: new Date()
      });
      await wishlist.save();
    }

    await wishlist.populate(WISHLIST_POPULATE_OPTIONS);
    return {
      wishlist: formatWishlistResponse(wishlist),
      alreadyInWishlist: alreadyExists
    };
  }

  /**
   * Remove a product from wishlist
   */
  async removeItemFromWishlist(userId, productId) {
    if (!isValidObjectId(String(productId))) {
      throw new AppError('معرف المنتج غير صالح / Invalid product ID', 400);
    }

    const wishlist = await Wishlist.findOne({ user: userId });
    if (!wishlist) {
      throw new AppError('قائمة المفضلة غير موجودة / Wishlist not found', 404);
    }

    const initialLength = wishlist.items.length;
    wishlist.items = wishlist.items.filter(
      (item) => String(item.product) !== String(productId)
    );

    if (wishlist.items.length === initialLength) {
      throw new AppError('المنتج غير موجود في قائمة المفضلة / Product not found in wishlist', 404);
    }

    await wishlist.save();
    await wishlist.populate(WISHLIST_POPULATE_OPTIONS);
    return formatWishlistResponse(wishlist);
  }

  /**
   * Clear all items from customer's wishlist
   */
  async clearWishlist(userId) {
    let wishlist = await Wishlist.findOne({ user: userId });
    if (!wishlist) {
      wishlist = await Wishlist.create({ user: userId, items: [] });
    } else {
      wishlist.items = [];
      await wishlist.save();
    }

    return formatWishlistResponse(wishlist);
  }

  /**
   * Move a product from wishlist to cart safely:
   * - Validates wishlist membership
   * - Adds to cart first (validating active status, quantity, and stock)
   * - Removes from wishlist ONLY after cart addition succeeds
   */
  async moveItemToCart(userId, productId, quantity = 1) {
    if (!isValidObjectId(String(productId))) {
      throw new AppError('معرف المنتج غير صالح / Invalid product ID', 400);
    }

    const wishlist = await Wishlist.findOne({ user: userId });
    if (!wishlist) {
      throw new AppError('قائمة المفضلة غير موجودة / Wishlist not found', 404);
    }

    const existsInWishlist = wishlist.items.some(
      (item) => String(item.product) === String(productId)
    );

    if (!existsInWishlist) {
      throw new AppError('المنتج غير موجود في قائمة المفضلة / Product not found in wishlist', 404);
    }

    // 1. Add to cart first — if this throws (inactive, out of stock, etc.), wishlist remains untouched
    const updatedCart = await cartService.addItemToCart(userId, productId, quantity);

    // 2. Remove from wishlist only after successful cart addition
    wishlist.items = wishlist.items.filter(
      (item) => String(item.product) !== String(productId)
    );
    await wishlist.save();
    await wishlist.populate(WISHLIST_POPULATE_OPTIONS);

    return {
      cart: updatedCart,
      wishlist: formatWishlistResponse(wishlist)
    };
  }
}

export const wishlistService = new WishlistService();
