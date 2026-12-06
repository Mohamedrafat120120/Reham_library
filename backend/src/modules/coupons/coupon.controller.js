import { couponService } from './coupon.service.js';
import { cartService } from '../carts/cart.service.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

/**
 * Admin: List all coupons
 * GET /api/v1/admin/coupons
 */
export const adminGetCoupons = asyncHandler(async (req, res) => {
  const result = await couponService.adminGetCoupons(req.query);
  res.status(200).json({
    status: 'success',
    ...result
  });
});

/**
 * Admin: Get single coupon details
 * GET /api/v1/admin/coupons/:id
 */
export const adminGetCouponById = asyncHandler(async (req, res) => {
  const coupon = await couponService.adminGetCouponById(req.params.id);
  res.status(200).json({
    status: 'success',
    data: { coupon }
  });
});

/**
 * Admin: Create a new coupon
 * POST /api/v1/admin/coupons
 */
export const adminCreateCoupon = asyncHandler(async (req, res) => {
  const coupon = await couponService.adminCreateCoupon(req.user._id, req.body);
  res.status(201).json({
    status: 'success',
    message: 'تم إنشاء كوبون الخصم بنجاح / Coupon created successfully',
    data: { coupon }
  });
});

/**
 * Admin: Update an existing coupon
 * PATCH /api/v1/admin/coupons/:id
 */
export const adminUpdateCoupon = asyncHandler(async (req, res) => {
  const coupon = await couponService.adminUpdateCoupon(req.params.id, req.body);
  res.status(200).json({
    status: 'success',
    message: 'تم تحديث كوبون الخصم بنجاح / Coupon updated successfully',
    data: { coupon }
  });
});

/**
 * Admin: Delete or safely deactivate a coupon
 * DELETE /api/v1/admin/coupons/:id
 */
export const adminDeleteCoupon = asyncHandler(async (req, res) => {
  const result = await couponService.adminDeleteOrDeactivateCoupon(req.params.id);
  res.status(200).json({
    status: 'success',
    ...result
  });
});

/**
 * Customer: Apply coupon to authenticated cart
 * POST /api/v1/cart/coupon
 */
export const applyCouponToCart = asyncHandler(async (req, res) => {
  const cart = await cartService.applyCoupon(req.user._id, req.body.code);
  res.status(200).json({
    status: 'success',
    message: 'تم تطبيق كود الخصم بنجاح / Coupon applied successfully',
    data: { cart }
  });
});

/**
 * Customer: Remove applied coupon from authenticated cart
 * DELETE /api/v1/cart/coupon
 */
export const removeCouponFromCart = asyncHandler(async (req, res) => {
  const cart = await cartService.removeCoupon(req.user._id);
  res.status(200).json({
    status: 'success',
    message: 'تمت إزالة كود الخصم من السلة / Coupon removed from cart',
    data: { cart }
  });
});
