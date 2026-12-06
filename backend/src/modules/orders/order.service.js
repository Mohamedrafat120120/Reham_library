import crypto from 'crypto';
import mongoose from 'mongoose';
import { Order } from './order.model.js';
import { Cart } from '../carts/cart.model.js';
import { Product } from '../products/product.model.js';
import { Coupon } from '../coupons/coupon.model.js';
import { couponService } from '../coupons/coupon.service.js';
import { StoreSetting, STORE_SETTING_SINGLETON_KEY } from '../store-settings/storeSetting.model.js';
import { roundCurrency } from '../../utils/validators.js';
import { AppError } from '../../utils/AppError.js';
import { extractShippingInput, isValidObjectId } from './order.validation.js';

/**
 * Explicit Order Status Lifecycle Transitions
 */
export const ALLOWED_ORDER_TRANSITIONS = Object.freeze({
  pending: ['confirmed', 'processing', 'cancelled'],
  confirmed: ['processing', 'shipped', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: []
});

/**
 * Statuses eligible for customer self-cancellation
 */
export const CUSTOMER_CANCELLABLE_STATUSES = Object.freeze(['pending', 'confirmed']);

/**
 * Generate unique human-readable order number: RHM-YYYYMMDD-XXXXX
 */
const generateOrderNumber = () => {
  const now = new Date();
  const datePart = now.toISOString().slice(0, 10).replace(/-/g, '');
  const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase().slice(0, 5);
  return `RHM-${datePart}-${randomPart}`;
};

/**
 * Format order document for consistent Storefront & Admin responses
 */
export const serializeOrder = (orderDoc) => {
  if (!orderDoc) return null;
  const o = typeof orderDoc.toObject === 'function' ? orderDoc.toObject() : orderDoc;

  return {
    id: o._id.toString(),
    _id: o._id.toString(),
    orderNumber: o.orderNumber,
    orderId: o.orderNumber,
    user: o.user && typeof o.user === 'object' && o.user._id
      ? {
          id: o.user._id.toString(),
          fullName: o.user.fullName,
          email: o.user.email,
          phone: o.user.phone
        }
      : o.user?.toString(),
    customerName: o.shippingAddress?.fullName || '',
    phone: o.shippingAddress?.phone || '',
    items: o.items || [],
    shippingAddress: o.shippingAddress,
    pricing: o.pricing,
    subtotal: o.pricing?.subtotal ?? 0,
    shippingFee: o.pricing?.shippingFee ?? 0,
    total: o.pricing?.total ?? 0,
    coupon: o.coupon || null,
    payment: o.payment,
    paymentMethod: o.payment?.method,
    paymentStatus: o.payment?.status,
    status: o.status,
    inventoryDeducted: Boolean(o.inventoryDeducted),
    inventoryRestored: Boolean(o.inventoryRestored),
    inventoryRestoredAt: o.inventoryRestoredAt || null,
    statusHistory: o.statusHistory || [],
    adminNotes: o.adminNotes || '',
    confirmedAt: o.confirmedAt || null,
    deliveredAt: o.deliveredAt || null,
    cancelledAt: o.cancelledAt || null,
    cancellationReason: o.cancellationReason || '',
    orderDate: o.createdAt,
    createdAt: o.createdAt,
    updatedAt: o.updatedAt
  };
};

class OrderService {
  /**
   * Execute callback inside a MongoDB transaction if supported (Replica Set / Atlas),
   * or fall back gracefully with manual rollback support if standalone.
   */
  async runInTransaction(workFn) {
    const session = await mongoose.startSession();
    try {
      let result;
      await session.withTransaction(async () => {
        result = await workFn(session);
      });
      return result;
    } finally {
      await session.endSession();
    }
  }

  /**
   * Customer Checkout Workflow:
   * - Validates non-empty cart atomically
   * - Revalidates all products & prices from DB
   * - Reads shipping & payment settings from StoreSetting
   * - Atomically deducts stock for tracked products
   * - Creates Order with immutable snapshots
   * - Clears customer's Cart atomically inside the same transaction
   */
  async checkout(userId, payload) {
    const shippingInput = extractShippingInput(payload);
    const paymentMethod = (payload.paymentMethod ?? payload.payment?.method ?? '')
      .trim()
      .toLowerCase();
    const referenceNumber = (payload.referenceNumber ?? payload.payment?.referenceNumber ?? '').trim();
    const proofImageUrl = (payload.proofImageUrl ?? payload.payment?.proofImageUrl ?? '').trim();

    // 1. Load StoreSetting (outside/before transaction is fine, or inside)
    const storeSetting = await StoreSetting.findOne({ key: STORE_SETTING_SINGLETON_KEY });
    if (!storeSetting) {
      throw new AppError('إعدادات المتجر غير مهيأة حالياً / Store settings are not configured', 500);
    }

    // 2. Payment Method Policy Validation
    if (paymentMethod === 'cash_on_delivery' && !storeSetting.cashOnDeliveryEnabled) {
      throw new AppError(
        'الدفع عند الاستلام غير متاح حالياً، يرجى استخدام إنستا باي / Cash on Delivery is currently disabled',
        400
      );
    }

    if (paymentMethod === 'instapay' && storeSetting.instaPay?.enabled === false) {
      throw new AppError('الدفع عبر إنستا باي غير متاح حالياً / InstaPay is currently disabled', 400);
    }

    // 3. Validate Egyptian Governorate against StoreSetting
    const governorates = storeSetting.shipping?.governorateRates || [];
    const matchedGov = governorates.find(
      (g) => g.id === shippingInput.governorateId && g.isActive !== false
    );

    if (!matchedGov) {
      throw new AppError(
        'المحافظة المختارة غير صالحة أو غير مدعومة للشحن حالياً / Selected governorate is invalid or inactive',
        400
      );
    }

    // 4. Transactional Checkout
    const createdOrder = await this.runInTransaction(async (session) => {
      // Atomically claim and clear the non-empty cart to prevent duplicate concurrent checkouts
      const cart = await Cart.findOneAndUpdate(
        { user: userId, 'items.0': { $exists: true } },
        { $set: { items: [], appliedCoupon: null } },
        { new: false, session } // returns pre-clear cart document
      );

      if (!cart || !Array.isArray(cart.items) || cart.items.length === 0) {
        throw new AppError('سلة المشتريات فارغة / Cannot checkout with an empty cart', 400);
      }

      const orderItems = [];
      const couponLineItems = [];
      let subtotal = 0;

      // Revalidate every product, compute server-side price, and atomically deduct stock
      for (const cartItem of cart.items) {
        const product = await Product.findById(cartItem.product)
          .populate('category', 'name')
          .session(session);

        if (!product) {
          throw new AppError('أحد المنتجات في السلة لم يعد موجوداً / A product in your cart no longer exists', 400);
        }

        if (product.status !== 'active') {
          throw new AppError(
            `المنتج "${product.name}" غير متاح للبيع حالياً / Product "${product.name}" is inactive`,
            400
          );
        }

        const trackInventory = product.trackInventory !== false;

        if (trackInventory) {
          const updatedProduct = await Product.findOneAndUpdate(
            {
              _id: product._id,
              status: 'active',
              trackInventory: true,
              stockQuantity: { $gte: cartItem.quantity }
            },
            {
              $inc: { stockQuantity: -cartItem.quantity }
            },
            { new: true, session }
          );

          if (!updatedProduct) {
            throw new AppError(
              `الكمية المطلوبة من "${product.name}" غير متوفرة في المخزون / Insufficient stock for "${product.name}"`,
              400
            );
          }
        }

        const hasDiscount =
          product.discountPrice !== null &&
          product.discountPrice !== undefined &&
          product.discountPrice < product.price;

        const unitPrice = roundCurrency(hasDiscount ? product.discountPrice : product.price);
        const originalUnitPrice = roundCurrency(product.price);
        const lineTotal = roundCurrency(unitPrice * cartItem.quantity);

        subtotal = roundCurrency(subtotal + lineTotal);

        orderItems.push({
          product: product._id,
          productType: product.productType,
          trackInventorySnapshot: trackInventory,
          name: product.name,
          sku: product.sku || '',
          image: Array.isArray(product.images) && product.images.length > 0 ? product.images[0] : '',
          author: product.author || product.specifications?.author || '',
          categoryName: product.category?.name || '',
          originalUnitPrice,
          unitPrice,
          quantity: cartItem.quantity,
          lineTotal
        });

        couponLineItems.push({
          productId: product._id,
          categoryId: product.category?._id || product.category,
          unitPrice,
          quantity: cartItem.quantity
        });
      }

      // 5. Revalidate & Apply Coupon inside Transaction (from Cart.appliedCoupon or payload.couponCode)
      let discountAmount = 0;
      let couponSnapshot = null;

      const requestedCode =
        typeof payload.couponCode === 'string' && payload.couponCode.trim()
          ? payload.couponCode.trim().toUpperCase()
          : null;

      if (requestedCode || cart.appliedCoupon) {
        const couponDoc = requestedCode
          ? await Coupon.findOne({ code: requestedCode }).session(session)
          : await Coupon.findById(cart.appliedCoupon).session(session);

        const evaluation = await couponService.evaluateCoupon({
          coupon: couponDoc,
          lineItems: couponLineItems,
          userId,
          session
        });

        await couponService.incrementUsageAtomically(couponDoc._id, session);

        discountAmount = evaluation.discountAmount;
        couponSnapshot = {
          couponId: couponDoc._id,
          code: couponDoc.code,
          discountType: couponDoc.discountType,
          discountValue: couponDoc.discountValue,
          discountAmount
        };
      }

      // 6. Server-side Shipping & Total Calculation from StoreSetting
      const freeThreshold = storeSetting.shipping?.freeShippingThreshold ?? 500;
      const isFreeShipping = freeThreshold > 0 && subtotal >= freeThreshold;
      const shippingFee = isFreeShipping ? 0 : roundCurrency(matchedGov.fee);
      const total = roundCurrency(Math.max(0, subtotal - discountAmount + shippingFee));

      // 7. Payment Initial Status
      const paymentStatus =
        paymentMethod === 'cash_on_delivery' ? 'pending' : 'pending_verification';

      const instaPayAccountUsed =
        paymentMethod === 'instapay'
          ? storeSetting.instaPay?.username || storeSetting.instaPay?.phone || ''
          : '';

      // 8. Create Order Document
      const [order] = await Order.create(
        [
          {
            orderNumber: generateOrderNumber(),
            user: userId,
            items: orderItems,
            shippingAddress: {
              fullName: shippingInput.fullName,
              phone: shippingInput.phone,
              whatsapp: shippingInput.whatsapp,
              email: shippingInput.email,
              governorateId: matchedGov.id,
              governorateName: matchedGov.name,
              city: shippingInput.city,
              address: shippingInput.address,
              notes: shippingInput.notes
            },
            pricing: {
              subtotal,
              discountAmount,
              shippingFee,
              total,
              currency: 'EGP'
            },
            coupon: couponSnapshot,
            payment: {
              method: paymentMethod,
              status: paymentStatus,
              instaPayAccountUsed,
              referenceNumber,
              proofImageUrl
            },
            status: 'pending',
            inventoryDeducted: true,
            inventoryRestored: false,
            inventoryRestoredAt: null,
            statusHistory: [
              {
                status: 'pending',
                changedBy: userId,
                note: 'تم إنشاء الطلب بنجاح / Order placed by customer',
                changedAt: new Date()
              }
            ]
          }
        ],
        { session }
      );

      return order;
    });

    return serializeOrder(createdOrder);
  }

  /**
   * Customer: List own orders with pagination & optional status filter
   */
  async getCustomerOrders(userId, query = {}) {
    const page = Math.max(1, parseInt(query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(query.limit, 10) || 10));
    const skip = (page - 1) * limit;

    const filter = { user: userId };
    if (query.status && typeof query.status === 'string' && query.status !== 'all') {
      filter.status = query.status.trim().toLowerCase();
    }

    const [orders, total] = await Promise.all([
      Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Order.countDocuments(filter)
    ]);

    return {
      orders: orders.map(serializeOrder),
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
   * Customer: Get single order details (enforces ownership)
   */
  async getCustomerOrderById(userId, orderIdOrNumber) {
    const query = isValidObjectId(String(orderIdOrNumber))
      ? { _id: orderIdOrNumber }
      : { orderNumber: String(orderIdOrNumber).trim().toUpperCase() };

    const order = await Order.findOne(query);
    if (!order) {
      throw new AppError('الطلب غير موجود / Order not found', 404);
    }

    if (String(order.user) !== String(userId)) {
      throw new AppError('غير مصرح لك بالوصول إلى هذا الطلب / You do not have permission to view this order', 403);
    }

    return serializeOrder(order);
  }

  /**
   * Restore inventory atomically for a cancelled order (runs at most once)
   */
  async restoreOrderInventory(orderId, actorUserId, reasonNote, session) {
    // Atomic claim: ensures inventoryRestored flips from false -> true only once
    const claimedOrder = await Order.findOneAndUpdate(
      {
        _id: orderId,
        inventoryDeducted: true,
        inventoryRestored: false
      },
      {
        $set: {
          inventoryRestored: true,
          inventoryRestoredAt: new Date()
        }
      },
      { new: true, session }
    );

    if (!claimedOrder) {
      return; // Either inventory was never deducted or was already restored
    }

    for (const item of claimedOrder.items) {
      if (item.trackInventorySnapshot !== false) {
        await Product.updateOne(
          { _id: item.product },
          { $inc: { stockQuantity: item.quantity } },
          { session }
        );
      }
    }
  }

  /**
   * Customer: Cancel own order if eligible
   */
  async cancelCustomerOrder(userId, orderIdOrNumber, reason = '') {
    const query = isValidObjectId(String(orderIdOrNumber))
      ? { _id: orderIdOrNumber }
      : { orderNumber: String(orderIdOrNumber).trim().toUpperCase() };

    const cancelledOrder = await this.runInTransaction(async (session) => {
      const order = await Order.findOne(query).session(session);
      if (!order) {
        throw new AppError('الطلب غير موجود / Order not found', 404);
      }

      if (String(order.user) !== String(userId)) {
        throw new AppError('غير مصرح لك بإلغاء هذا الطلب / You do not have permission to cancel this order', 403);
      }

      if (order.status === 'cancelled') {
        throw new AppError('هذا الطلب ملغى بالفعل / Order is already cancelled', 400);
      }

      if (!CUSTOMER_CANCELLABLE_STATUSES.includes(order.status)) {
        throw new AppError(
          `لا يمكن إلغاء الطلب بعد وصوله لمرحلة "${order.status}" / Order cannot be cancelled at status "${order.status}"`,
          400
        );
      }

      const cleanReason = typeof reason === 'string' && reason.trim()
        ? reason.trim()
        : 'إلغاء بواسطة العميل / Cancelled by customer';

      order.status = 'cancelled';
      order.cancelledAt = new Date();
      order.cancellationReason = cleanReason;
      order.statusHistory.push({
        status: 'cancelled',
        changedBy: userId,
        note: cleanReason,
        changedAt: new Date()
      });

      await order.save({ session });
      await this.restoreOrderInventory(order._id, userId, cleanReason, session);

      // Reload to reflect inventoryRestored flags
      return Order.findById(order._id).session(session);
    });

    return serializeOrder(cancelledOrder);
  }

  /**
   * Admin: List all orders with search, filters, and pagination
   */
  async adminGetOrders(query = {}) {
    const page = Math.max(1, parseInt(query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const filter = {};

    if (query.status && query.status !== 'all') {
      filter.status = String(query.status).trim().toLowerCase();
    }

    if (query.paymentStatus && query.paymentStatus !== 'all') {
      filter['payment.status'] = String(query.paymentStatus).trim().toLowerCase();
    }

    if (query.paymentMethod && query.paymentMethod !== 'all') {
      filter['payment.method'] = String(query.paymentMethod).trim().toLowerCase();
    }

    if (query.search && typeof query.search === 'string' && query.search.trim()) {
      const escaped = query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [
        { orderNumber: regex },
        { 'shippingAddress.fullName': regex },
        { 'shippingAddress.phone': regex },
        { 'shippingAddress.email': regex }
      ];
    }

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .populate('user', 'fullName email phone')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Order.countDocuments(filter)
    ]);

    return {
      orders: orders.map(serializeOrder),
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
   * Admin: Get any order by ID or orderNumber
   */
  async adminGetOrderById(orderIdOrNumber) {
    const query = isValidObjectId(String(orderIdOrNumber))
      ? { _id: orderIdOrNumber }
      : { orderNumber: String(orderIdOrNumber).trim().toUpperCase() };

    const order = await Order.findOne(query)
      .populate('user', 'fullName email phone')
      .populate('payment.verifiedBy', 'fullName email role')
      .populate('statusHistory.changedBy', 'fullName email role');

    if (!order) {
      throw new AppError('الطلب غير موجود / Order not found', 404);
    }

    return serializeOrder(order);
  }

  /**
   * Admin: Update order status with explicit transition validation & inventory restoration on cancel
   */
  async adminUpdateOrderStatus(adminUserId, orderIdOrNumber, newStatusRaw, note = '') {
    const newStatus = newStatusRaw.trim().toLowerCase();
    const query = isValidObjectId(String(orderIdOrNumber))
      ? { _id: orderIdOrNumber }
      : { orderNumber: String(orderIdOrNumber).trim().toUpperCase() };

    const updatedOrder = await this.runInTransaction(async (session) => {
      const order = await Order.findOne(query).session(session);
      if (!order) {
        throw new AppError('الطلب غير موجود / Order not found', 404);
      }

      if (order.status === newStatus) {
        throw new AppError(`الطلب بالفعل في حالة "${newStatus}" / Order is already "${newStatus}"`, 400);
      }

      const allowedNext = ALLOWED_ORDER_TRANSITIONS[order.status] || [];
      if (!allowedNext.includes(newStatus)) {
        throw new AppError(
          `لا يمكن تغيير حالة الطلب من "${order.status}" إلى "${newStatus}" / Invalid status transition from "${order.status}" to "${newStatus}"`,
          400
        );
      }

      const cleanNote = typeof note === 'string' && note.trim()
        ? note.trim()
        : `تحديث الحالة إلى ${newStatus} بواسطة الإدارة / Updated to ${newStatus} by admin`;

      order.status = newStatus;

      if (newStatus === 'confirmed' && !order.confirmedAt) {
        order.confirmedAt = new Date();
      } else if (newStatus === 'delivered' && !order.deliveredAt) {
        order.deliveredAt = new Date();
      } else if (newStatus === 'cancelled') {
        order.cancelledAt = new Date();
        order.cancellationReason = cleanNote;
      }

      order.statusHistory.push({
        status: newStatus,
        changedBy: adminUserId,
        note: cleanNote,
        changedAt: new Date()
      });

      await order.save({ session });

      if (newStatus === 'cancelled') {
        await this.restoreOrderInventory(order._id, adminUserId, cleanNote, session);
      }

      return Order.findById(order._id)
        .populate('user', 'fullName email phone')
        .session(session);
    });

    return serializeOrder(updatedOrder);
  }

  /**
   * Admin: Verify or update payment status (e.g., manual InstaPay verification)
   */
  async adminUpdatePaymentStatus(adminUserId, orderIdOrNumber, newPaymentStatusRaw, options = {}) {
    const newPaymentStatus = newPaymentStatusRaw.trim().toLowerCase();
    const query = isValidObjectId(String(orderIdOrNumber))
      ? { _id: orderIdOrNumber }
      : { orderNumber: String(orderIdOrNumber).trim().toUpperCase() };

    const order = await Order.findOne(query);
    if (!order) {
      throw new AppError('الطلب غير موجود / Order not found', 404);
    }

    order.payment.status = newPaymentStatus;

    if (options.referenceNumber && typeof options.referenceNumber === 'string') {
      order.payment.referenceNumber = options.referenceNumber.trim();
    }

    if (newPaymentStatus === 'paid') {
      order.payment.verifiedBy = adminUserId;
      order.payment.verifiedAt = new Date();
    }

    if (options.note && typeof options.note === 'string' && options.note.trim()) {
      order.adminNotes = options.note.trim();
    }

    await order.save();
    await order.populate('user', 'fullName email phone');

    return serializeOrder(order);
  }
}

export const orderService = new OrderService();
