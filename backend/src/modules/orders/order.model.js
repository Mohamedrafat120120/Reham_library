import mongoose from 'mongoose';
import {
  EMAIL_REGEX,
  normalizeEgyptianPhone,
  isValidEgyptianPhone,
  isValidUrlOrPath,
  isInteger,
  roundCurrency
} from '../../utils/validators.js';
import { PRODUCT_TYPES } from '../products/product.model.js';

export const ORDER_STATUSES = Object.freeze([
  'pending',
  'confirmed',
  'processing',
  'shipped',
  'delivered',
  'cancelled'
]);

export const PAYMENT_METHODS = Object.freeze([
  'instapay',
  'cash_on_delivery'
]);

export const PAYMENT_STATUSES = Object.freeze([
  'pending',
  'pending_verification',
  'paid',
  'failed',
  'refunded'
]);

export const ORDER_CURRENCIES = Object.freeze(['EGP']);

const orderItemSnapshotSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: [true, 'Product reference is required on order item']
    },
    productType: {
      type: String,
      required: true,
      enum: {
        values: PRODUCT_TYPES,
        message: 'Invalid productType snapshot'
      }
    },
    trackInventorySnapshot: {
      type: Boolean,
      required: true,
      default: true
    },
    name: {
      type: String,
      required: [true, 'Product name snapshot is required'],
      trim: true
    },
    sku: {
      type: String,
      trim: true,
      default: ''
    },
    image: {
      type: String,
      trim: true,
      default: ''
    },
    author: {
      type: String,
      trim: true,
      default: ''
    },
    categoryName: {
      type: String,
      trim: true,
      default: ''
    },
    originalUnitPrice: {
      type: Number,
      required: [true, 'Original unit price snapshot (EGP) is required'],
      min: [0, 'Original unit price cannot be negative'],
      set: roundCurrency
    },
    unitPrice: {
      type: Number,
      required: [true, 'Unit price snapshot (EGP) is required'],
      min: [0, 'Unit price cannot be negative'],
      set: roundCurrency
    },
    quantity: {
      type: Number,
      required: [true, 'Item quantity is required'],
      min: [1, 'Item quantity must be at least 1'],
      validate: {
        validator: isInteger,
        message: 'Item quantity must be an integer'
      }
    },
    lineTotal: {
      type: Number,
      required: [true, 'Line total (EGP) is required'],
      min: [0, 'Line total cannot be negative'],
      set: roundCurrency
    }
  },
  { _id: false }
);

const shippingAddressSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Recipient full name is required'],
      trim: true,
      minlength: [3, 'Full name must be at least 3 characters long'],
      maxlength: [100, 'Full name cannot exceed 100 characters']
    },
    phone: {
      type: String,
      required: [true, 'Recipient phone number is required'],
      set: normalizeEgyptianPhone,
      validate: {
        validator: isValidEgyptianPhone,
        message: 'Recipient phone must be a valid 11-digit Egyptian mobile number'
      }
    },
    whatsapp: {
      type: String,
      set: normalizeEgyptianPhone,
      validate: {
        validator: (val) => !val || isValidEgyptianPhone(val),
        message: 'WhatsApp number must be a valid 11-digit Egyptian mobile number'
      },
      default: undefined
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      validate: {
        validator: (val) => !val || EMAIL_REGEX.test(val),
        message: 'Invalid shipping email address'
      },
      default: ''
    },
    governorateId: {
      type: String,
      required: [true, 'Governorate ID is required'],
      trim: true,
      lowercase: true
    },
    governorateName: {
      type: String,
      required: [true, 'Governorate name snapshot is required'],
      trim: true
    },
    city: {
      type: String,
      required: [true, 'City / district is required'],
      trim: true,
      minlength: [2, 'City must be at least 2 characters long'],
      maxlength: [100, 'City cannot exceed 100 characters']
    },
    address: {
      type: String,
      required: [true, 'Detailed street address is required'],
      trim: true,
      minlength: [8, 'Address must be at least 8 characters long'],
      maxlength: [500, 'Address cannot exceed 500 characters']
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [500, 'Delivery notes cannot exceed 500 characters'],
      default: ''
    }
  },
  { _id: false }
);

const orderPricingSchema = new mongoose.Schema(
  {
    subtotal: {
      type: Number,
      required: [true, 'Order subtotal (EGP) is required'],
      min: [0, 'Subtotal cannot be negative'],
      set: roundCurrency
    },
    discountAmount: {
      type: Number,
      required: true,
      default: 0,
      min: [0, 'Discount amount cannot be negative'],
      set: roundCurrency
    },
    shippingFee: {
      type: Number,
      required: true,
      default: 0,
      min: [0, 'Shipping fee cannot be negative'],
      set: roundCurrency
    },
    total: {
      type: Number,
      required: [true, 'Order total (EGP) is required'],
      min: [0, 'Order total cannot be negative'],
      set: roundCurrency
    },
    currency: {
      type: String,
      required: true,
      enum: {
        values: ORDER_CURRENCIES,
        message: 'Order currency must be EGP'
      },
      default: 'EGP'
    }
  },
  { _id: false }
);

const orderCouponSnapshotSchema = new mongoose.Schema(
  {
    couponId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Coupon',
      required: true
    },
    code: {
      type: String,
      required: true,
      trim: true,
      uppercase: true
    },
    discountType: {
      type: String,
      required: true,
      enum: ['percentage', 'fixed']
    },
    discountValue: {
      type: Number,
      required: true,
      min: 0
    },
    discountAmount: {
      type: Number,
      required: true,
      min: 0,
      set: roundCurrency
    }
  },
  { _id: false }
);

const orderPaymentSchema = new mongoose.Schema(
  {
    method: {
      type: String,
      required: true,
      enum: {
        values: PAYMENT_METHODS,
        message: 'Payment method must be instapay or cash_on_delivery'
      },
      default: 'instapay'
    },
    status: {
      type: String,
      required: true,
      enum: {
        values: PAYMENT_STATUSES,
        message: 'Payment status must be one of: pending, pending_verification, paid, failed, refunded'
      },
      default: function () {
        return this.method === 'cash_on_delivery'
          ? 'pending'
          : 'pending_verification';
      }
    },
    instaPayAccountUsed: {
      type: String,
      trim: true,
      default: ''
    },
    referenceNumber: {
      type: String,
      trim: true,
      maxlength: [100, 'Payment reference number cannot exceed 100 characters'],
      default: ''
    },
    proofImageUrl: {
      type: String,
      trim: true,
      validate: {
        validator: (val) => !val || isValidUrlOrPath(val),
        message: 'Payment proof image must be a valid URL or path'
      },
      default: ''
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    verifiedAt: {
      type: Date,
      default: null
    }
  },
  { _id: false }
);

const statusHistoryEntrySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      required: true,
      enum: ORDER_STATUSES
    },
    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    note: {
      type: String,
      trim: true,
      maxlength: [500, 'Status history note cannot exceed 500 characters'],
      default: ''
    },
    changedAt: {
      type: Date,
      required: true,
      default: Date.now
    }
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      required: [true, 'Order number is required'],
      trim: true,
      uppercase: true
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Customer user reference is required']
    },
    items: {
      type: [orderItemSnapshotSchema],
      required: [true, 'Order items are required'],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length >= 1,
        message: 'Order must contain at least one item'
      }
    },
    shippingAddress: {
      type: shippingAddressSchema,
      required: [true, 'Shipping address is required']
    },
    pricing: {
      type: orderPricingSchema,
      required: [true, 'Order pricing breakdown is required']
    },
    coupon: {
      type: orderCouponSnapshotSchema,
      default: null
    },
    payment: {
      type: orderPaymentSchema,
      required: true,
      default: () => ({
        method: 'instapay',
        status: 'pending_verification'
      })
    },
    status: {
      type: String,
      required: true,
      enum: {
        values: ORDER_STATUSES,
        message: 'Order status must be one of: pending, confirmed, processing, shipped, delivered, cancelled'
      },
      default: 'pending'
    },
    inventoryDeducted: {
      type: Boolean,
      required: true,
      default: false
    },
    inventoryRestored: {
      type: Boolean,
      required: true,
      default: false
    },
    inventoryRestoredAt: {
      type: Date,
      default: null
    },
    statusHistory: {
      type: [statusHistoryEntrySchema],
      required: true,
      default: () => [{ status: 'pending', changedAt: new Date() }]
    },
    adminNotes: {
      type: String,
      trim: true,
      maxlength: [1000, 'Admin notes cannot exceed 1000 characters'],
      default: ''
    },
    confirmedAt: {
      type: Date,
      default: null
    },
    deliveredAt: {
      type: Date,
      default: null
    },
    cancelledAt: {
      type: Date,
      default: null
    },
    cancellationReason: {
      type: String,
      trim: true,
      maxlength: [500, 'Cancellation reason cannot exceed 500 characters'],
      default: ''
    }
  },
  {
    collection: 'orders',
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        delete ret.__v;
        return ret;
      }
    },
    toObject: {
      transform: (_doc, ret) => {
        delete ret.__v;
        return ret;
      }
    }
  }
);

// Indexes
orderSchema.index({ orderNumber: 1 }, { unique: true });
orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });
orderSchema.index({ 'payment.status': 1, createdAt: -1 });
orderSchema.index({ 'shippingAddress.phone': 1 });
orderSchema.index({ 'coupon.couponId': 1, user: 1, status: 1 });
orderSchema.index({ createdAt: -1 });

export const Order =
  mongoose.models.Order || mongoose.model('Order', orderSchema);

export default Order;
