import { Coupon } from './coupon.model.js';
import { Order } from '../orders/order.model.js';
import { roundCurrency } from '../../utils/validators.js';
import { AppError } from '../../utils/AppError.js';
import { isValidObjectId } from './coupon.validation.js';

/**
 * Compute eligible subtotal and discount breakdown for a given coupon and normalized line items.
 * Each lineItem must have: { productId, categoryId, unitPrice, quantity }
 */
export const calculateCouponDiscount = (coupon, lineItems) => {
  const activeItems = Array.isArray(lineItems) ? lineItems : [];
  const cartSubtotal = roundCurrency(
    activeItems.reduce((sum, item) => sum + roundCurrency(item.unitPrice * item.quantity), 0)
  );

  const hasProductRestrictions =
    Array.isArray(coupon.applicableProducts) && coupon.applicableProducts.length > 0;
  const hasCategoryRestrictions =
    Array.isArray(coupon.applicableCategories) && coupon.applicableCategories.length > 0;

  const allowedProductIds = new Set(
    (coupon.applicableProducts || []).map((id) => String(id))
  );
  const allowedCategoryIds = new Set(
    (coupon.applicableCategories || []).map((id) => String(id))
  );

  let eligibleSubtotal = 0;
  let eligibleItemsCount = 0;

  for (const item of activeItems) {
    const isEligible =
      (!hasProductRestrictions && !hasCategoryRestrictions) ||
      (hasProductRestrictions && allowedProductIds.has(String(item.productId))) ||
      (hasCategoryRestrictions && item.categoryId && allowedCategoryIds.has(String(item.categoryId)));

    if (isEligible) {
      eligibleSubtotal = roundCurrency(
        eligibleSubtotal + roundCurrency(item.unitPrice * item.quantity)
      );
      eligibleItemsCount += item.quantity;
    }
  }

  let discountAmount = 0;
  if (eligibleSubtotal > 0) {
    if (coupon.discountType === 'percentage') {
      const rawDiscount = roundCurrency((eligibleSubtotal * coupon.discountValue) / 100);
      discountAmount =
        coupon.maxDiscountAmount !== null && coupon.maxDiscountAmount !== undefined
          ? Math.min(rawDiscount, coupon.maxDiscountAmount, eligibleSubtotal)
          : Math.min(rawDiscount, eligibleSubtotal);
    } else {
      // Fixed EGP discount cannot exceed eligible subtotal
      discountAmount = Math.min(coupon.discountValue, eligibleSubtotal);
    }
    discountAmount = roundCurrency(Math.max(0, discountAmount));
  }

  return {
    cartSubtotal,
    eligibleSubtotal,
    eligibleItemsCount,
    discountAmount
  };
};

class CouponService {
  /**
   * Shared validation + calculation helper for both Cart and Checkout Transaction.
   * Throws AppError if coupon is ineligible.
   */
  async evaluateCoupon({ coupon, lineItems, userId, session = null }) {
    if (!coupon) {
      throw new AppError('كود الخصم غير موجود / Coupon code not found', 404);
    }

    if (!coupon.isActive) {
      throw new AppError('كود الخصم غير مفعل حالياً / Coupon is currently inactive', 400);
    }

    const now = Date.now();
    if (new Date(coupon.startsAt).getTime() > now) {
      throw new AppError('كود الخصم لم يبدأ العمل به بعد / Coupon is not active yet', 400);
    }

    if (new Date(coupon.expiresAt).getTime() <= now) {
      throw new AppError('انتهت صلاحية كود الخصم / Coupon has expired', 400);
    }

    if (coupon.usageLimit !== null && coupon.usageLimit !== undefined && coupon.usedCount >= coupon.usageLimit) {
      throw new AppError('تم استنفاد الحد الأقصى لاستخدام هذا الكوبون / Coupon global usage limit reached', 400);
    }

    // Check per-user usage limit via indexed Order query (excluding cancelled orders)
    const userOrderCountQuery = Order.countDocuments({
      'coupon.couponId': coupon._id,
      user: userId,
      status: { $ne: 'cancelled' }
    });
    if (session) userOrderCountQuery.session(session);
    const userUsageCount = await userOrderCountQuery;

    if (userUsageCount >= coupon.perUserLimit) {
      throw new AppError(
        'لقد استنفدت الحد الأقصى المسموح به لاستخدام هذا الكوبون / You have reached your usage limit for this coupon',
        400
      );
    }

    const breakdown = calculateCouponDiscount(coupon, lineItems);

    if (breakdown.cartSubtotal <= 0 || breakdown.eligibleItemsCount === 0 || breakdown.eligibleSubtotal <= 0) {
      throw new AppError(
        'هذا الكوبون لا ينطبق على أي من المنتجات الموجودة في سلتك / Coupon does not apply to any eligible products in your cart',
        400
      );
    }

    if (breakdown.cartSubtotal < coupon.minOrderAmount) {
      throw new AppError(
        `الحد الأدنى للطلب لاستخدام هذا الكوبون هو ${coupon.minOrderAmount} ج.م / Minimum order amount of ${coupon.minOrderAmount} EGP is required`,
        400
      );
    }

    return {
      coupon,
      ...breakdown
    };
  }

  /**
   * Atomically increment usedCount inside Checkout Transaction with concurrency guard
   */
  async incrementUsageAtomically(couponId, session) {
    const updated = await Coupon.findOneAndUpdate(
      {
        _id: couponId,
        isActive: true,
        $or: [
          { usageLimit: null },
          { $expr: { $lt: ['$usedCount', '$usageLimit'] } }
        ]
      },
      { $inc: { usedCount: 1 } },
      { new: true, session }
    );

    if (!updated) {
      throw new AppError(
        'تم استنفاد الحد الأقصى لاستخدام هذا الكوبون / Coupon usage limit reached',
        400
      );
    }

    return updated;
  }

  /**
   * Admin: List coupons with search, type/status/date filters, and pagination
   */
  async adminGetCoupons(query = {}) {
    const page = Math.max(1, parseInt(query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const filter = {};
    const now = new Date();

    if (query.discountType && query.discountType !== 'all') {
      filter.discountType = String(query.discountType).trim().toLowerCase();
    }

    if (query.status && query.status !== 'all') {
      const status = String(query.status).trim().toLowerCase();
      if (status === 'active') {
        filter.isActive = true;
        filter.startsAt = { $lte: now };
        filter.expiresAt = { $gt: now };
      } else if (status === 'inactive') {
        filter.isActive = false;
      } else if (status === 'expired') {
        filter.expiresAt = { $lte: now };
      } else if (status === 'upcoming') {
        filter.isActive = true;
        filter.startsAt = { $gt: now };
      }
    }

    if (query.search && typeof query.search === 'string' && query.search.trim()) {
      const escaped = query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [{ code: regex }, { description: regex }];
    }

    const [coupons, total] = await Promise.all([
      Coupon.find(filter)
        .populate('createdBy', 'fullName email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Coupon.countDocuments(filter)
    ]);

    return {
      coupons,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
        hasMore: page * limit < total
      }
    };
  }

  /**
   * Admin: Get coupon details by ID
   */
  async adminGetCouponById(couponId) {
    if (!isValidObjectId(String(couponId))) {
      throw new AppError('معرف الكوبون غير صالح / Invalid coupon ID', 400);
    }

    const coupon = await Coupon.findById(couponId)
      .populate('applicableCategories', 'name slug')
      .populate('applicableProducts', 'name slug sku')
      .populate('createdBy', 'fullName email');

    if (!coupon) {
      throw new AppError('الكوبون غير موجود / Coupon not found', 404);
    }

    return coupon;
  }

  /**
   * Admin: Create a new coupon
   */
  async adminCreateCoupon(adminUserId, payload) {
    const normalizedCode = payload.code.trim().toUpperCase();

    const existing = await Coupon.findOne({ code: normalizedCode });
    if (existing) {
      throw new AppError(`كود الخصم "${normalizedCode}" مستخدم بالفعل / Coupon code already exists`, 409);
    }

    const coupon = await Coupon.create({
      code: normalizedCode,
      description: payload.description?.trim() || '',
      discountType: payload.discountType,
      discountValue: payload.discountValue,
      maxDiscountAmount: payload.maxDiscountAmount ?? null,
      minOrderAmount: payload.minOrderAmount ?? 0,
      applicableCategories: payload.applicableCategories || [],
      applicableProducts: payload.applicableProducts || [],
      usageLimit: payload.usageLimit ?? null,
      perUserLimit: payload.perUserLimit ?? 1,
      startsAt: payload.startsAt ? new Date(payload.startsAt) : new Date(),
      expiresAt: new Date(payload.expiresAt),
      isActive: payload.isActive !== undefined ? Boolean(payload.isActive) : true,
      createdBy: adminUserId
    });

    return coupon;
  }

  /**
   * Admin: Update an existing coupon
   */
  async adminUpdateCoupon(couponId, payload) {
    if (!isValidObjectId(String(couponId))) {
      throw new AppError('معرف الكوبون غير صالح / Invalid coupon ID', 400);
    }

    const coupon = await Coupon.findById(couponId);
    if (!coupon) {
      throw new AppError('الكوبون غير موجود / Coupon not found', 404);
    }

    if (payload.code !== undefined) {
      const normalizedCode = payload.code.trim().toUpperCase();
      if (normalizedCode !== coupon.code) {
        const duplicate = await Coupon.findOne({ code: normalizedCode, _id: { $ne: coupon._id } });
        if (duplicate) {
          throw new AppError(`كود الخصم "${normalizedCode}" مستخدم بالفعل / Coupon code already exists`, 409);
        }
        coupon.code = normalizedCode;
      }
    }

    if (payload.description !== undefined) coupon.description = payload.description.trim();
    if (payload.discountType !== undefined) coupon.discountType = payload.discountType;
    if (payload.discountValue !== undefined) coupon.discountValue = payload.discountValue;
    if (payload.maxDiscountAmount !== undefined) coupon.maxDiscountAmount = payload.maxDiscountAmount;
    if (payload.minOrderAmount !== undefined) coupon.minOrderAmount = payload.minOrderAmount;
    if (payload.applicableCategories !== undefined) coupon.applicableCategories = payload.applicableCategories;
    if (payload.applicableProducts !== undefined) coupon.applicableProducts = payload.applicableProducts;
    if (payload.usageLimit !== undefined) coupon.usageLimit = payload.usageLimit;
    if (payload.perUserLimit !== undefined) coupon.perUserLimit = payload.perUserLimit;
    if (payload.startsAt !== undefined) coupon.startsAt = new Date(payload.startsAt);
    if (payload.expiresAt !== undefined) coupon.expiresAt = new Date(payload.expiresAt);
    if (payload.isActive !== undefined) coupon.isActive = Boolean(payload.isActive);

    if (coupon.discountType === 'percentage' && coupon.discountValue > 100) {
      throw new AppError('نسبة الخصم لا يمكن أن تتجاوز 100% / Percentage discount cannot exceed 100%', 400);
    }

    if (new Date(coupon.expiresAt).getTime() <= new Date(coupon.startsAt).getTime()) {
      throw new AppError('تاريخ الانتهاء يجب أن يكون بعد تاريخ البداية / expiresAt must be strictly after startsAt', 400);
    }

    await coupon.save();
    return coupon;
  }

  /**
   * Admin: Delete unused coupon, or safely deactivate if already used by orders
   */
  async adminDeleteOrDeactivateCoupon(couponId) {
    if (!isValidObjectId(String(couponId))) {
      throw new AppError('معرف الكوبون غير صالح / Invalid coupon ID', 400);
    }

    const coupon = await Coupon.findById(couponId);
    if (!coupon) {
      throw new AppError('الكوبون غير موجود / Coupon not found', 404);
    }

    const usedInOrders = await Order.countDocuments({ 'coupon.couponId': coupon._id });
    if (usedInOrders > 0 || coupon.usedCount > 0) {
      coupon.isActive = false;
      await coupon.save();
      return {
        deleted: false,
        deactivated: true,
        message: 'تم تعطيل الكوبون بأمان بدلاً من حذفه لأنه مرتبط بطلبات سابقة / Coupon safely deactivated because it was used in existing orders',
        coupon
      };
    }

    await Coupon.deleteOne({ _id: coupon._id });
    return {
      deleted: true,
      deactivated: false,
      message: 'تم حذف الكوبون بنجاح / Coupon deleted successfully',
      coupon: null
    };
  }
}

export const couponService = new CouponService();
