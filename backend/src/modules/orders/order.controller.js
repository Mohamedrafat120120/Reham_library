import { orderService } from './order.service.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

/**
 * Customer: Checkout from current cart
 * POST /api/v1/orders/checkout
 */
export const checkout = asyncHandler(async (req, res) => {
  const order = await orderService.checkout(req.user._id, req.body);

  res.status(201).json({
    status: 'success',
    message: 'تم إنشاء الطلب بنجاح / Order placed successfully',
    data: {
      order
    }
  });
});

/**
 * Customer: List authenticated customer's orders
 * GET /api/v1/orders/my-orders
 */
export const getMyOrders = asyncHandler(async (req, res) => {
  const result = await orderService.getCustomerOrders(req.user._id, req.query);

  res.status(200).json({
    status: 'success',
    ...result
  });
});

/**
 * Customer: Get details of a specific owned order
 * GET /api/v1/orders/:id
 */
export const getMyOrderById = asyncHandler(async (req, res) => {
  const order = await orderService.getCustomerOrderById(req.user._id, req.params.id);

  res.status(200).json({
    status: 'success',
    data: {
      order
    }
  });
});

/**
 * Customer: Cancel an eligible owned order
 * PATCH /api/v1/orders/:id/cancel
 */
export const cancelMyOrder = asyncHandler(async (req, res) => {
  const order = await orderService.cancelCustomerOrder(
    req.user._id,
    req.params.id,
    req.body?.reason
  );

  res.status(200).json({
    status: 'success',
    message: 'تم إلغاء الطلب وإرجاع المخزون بنجاح / Order cancelled successfully',
    data: {
      order
    }
  });
});

/**
 * Admin: List all orders with search, filters, and pagination
 * GET /api/v1/admin/orders
 */
export const adminGetOrders = asyncHandler(async (req, res) => {
  const result = await orderService.adminGetOrders(req.query);

  res.status(200).json({
    status: 'success',
    ...result
  });
});

/**
 * Admin: Get full order details
 * GET /api/v1/admin/orders/:id
 */
export const adminGetOrderById = asyncHandler(async (req, res) => {
  const order = await orderService.adminGetOrderById(req.params.id);

  res.status(200).json({
    status: 'success',
    data: {
      order
    }
  });
});

/**
 * Admin: Update order status with lifecycle validation
 * PATCH /api/v1/admin/orders/:id/status
 */
export const adminUpdateOrderStatus = asyncHandler(async (req, res) => {
  const { status, note } = req.body;
  const order = await orderService.adminUpdateOrderStatus(
    req.user._id,
    req.params.id,
    status,
    note
  );

  res.status(200).json({
    status: 'success',
    message: 'تم تحديث حالة الطلب بنجاح / Order status updated successfully',
    data: {
      order
    }
  });
});

/**
 * Admin: Verify or update payment status (e.g. InstaPay verification)
 * PATCH /api/v1/admin/orders/:id/payment-status
 */
export const adminUpdatePaymentStatus = asyncHandler(async (req, res) => {
  const { status, referenceNumber, note } = req.body;
  const order = await orderService.adminUpdatePaymentStatus(
    req.user._id,
    req.params.id,
    status,
    { referenceNumber, note }
  );

  res.status(200).json({
    status: 'success',
    message: 'تم تحديث حالة الدفع بنجاح / Payment status updated successfully',
    data: {
      order
    }
  });
});
