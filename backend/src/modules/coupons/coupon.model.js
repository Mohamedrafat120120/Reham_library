import mongoose from 'mongoose';
import { isInteger, roundCurrency } from '../../utils/validators.js';

export const COUPON_DISCOUNT_TYPES = Object.freeze(['percentage', 'fixed']);

const couponSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: [true, 'Coupon code is required'],
      trim: true,
      uppercase: true,
      minlength: [3, 'Coupon code must be at least 3 characters long'],
      maxlength: [32, 'Coupon code cannot exceed 32 characters'],
      match: [/^[A-Z0-9_-]+$/, 'Coupon code may only contain uppercase letters, numbers, underscores, and hyphens']
    },
    description: {
      type: String,
      trim: true,
      maxlength: [300, 'Coupon description cannot exceed 300 characters'],
      default: ''
    },
    discountType: {
      type: String,
      required: true,
      enum: {
        values: COUPON_DISCOUNT_TYPES,
        message: 'discountType must be percentage or fixed'
      },
      default: 'percentage'
    },
    discountValue: {
      type: Number,
      required: [true, 'Discount value is required'],
      min: [0.01, 'Discount value must be greater than 0'],
      set: roundCurrency,
      validate: {
        validator: function (val) {
          if (this.discountType === 'percentage') {
            return val <= 100;
          }
          return true;
        },
        message: 'Percentage discount value cannot exceed 100%'
      }
    },
    // Optional EGP cap for percentage coupons
    maxDiscountAmount: {
      type: Number,
      default: null,
      min: [0, 'maxDiscountAmount cannot be negative'],
      set: (val) => (val === null || val === undefined || val === '' ? null : roundCurrency(Number(val)))
    },
    // Minimum order subtotal in EGP
    minOrderAmount: {
      type: Number,
      required: true,
      default: 0,
      min: [0, 'minOrderAmount cannot be negative'],
      set: roundCurrency
    },
    applicableCategories: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Category'
        }
      ],
      required: true,
      default: []
    },
    applicableProducts: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Product'
        }
      ],
      required: true,
      default: []
    },
    usageLimit: {
      type: Number,
      default: null,
      min: [1, 'usageLimit must be at least 1 when set'],
      validate: {
        validator: (val) => val === null || val === undefined || isInteger(val),
        message: 'usageLimit must be an integer'
      }
    },
    usedCount: {
      type: Number,
      required: true,
      default: 0,
      min: [0, 'usedCount cannot be negative'],
      validate: {
        validator: isInteger,
        message: 'usedCount must be an integer'
      }
    },
    perUserLimit: {
      type: Number,
      required: true,
      default: 1,
      min: [1, 'perUserLimit must be at least 1'],
      validate: {
        validator: isInteger,
        message: 'perUserLimit must be an integer'
      }
    },
    startsAt: {
      type: Date,
      required: true,
      default: Date.now
    },
    expiresAt: {
      type: Date,
      required: [true, 'Coupon expiration date is required'],
      validate: {
        validator: function (val) {
          if (!this.startsAt || !val) return true;
          return new Date(val).getTime() > new Date(this.startsAt).getTime();
        },
        message: 'Coupon expiresAt must be strictly after startsAt'
      }
    },
    isActive: {
      type: Boolean,
      required: true,
      default: true
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    }
  },
  {
    collection: 'coupons',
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
couponSchema.index({ code: 1 }, { unique: true });
couponSchema.index({ isActive: 1, startsAt: 1, expiresAt: 1 });

export const Coupon =
  mongoose.models.Coupon || mongoose.model('Coupon', couponSchema);

export default Coupon;
