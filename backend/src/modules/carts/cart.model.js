import mongoose from 'mongoose';
import { isInteger } from '../../utils/validators.js';

const cartItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: [true, 'Product reference is required for cart item']
    },
    quantity: {
      type: Number,
      required: true,
      default: 1,
      min: [1, 'Cart item quantity must be at least 1'],
      max: [100, 'Cart item quantity cannot exceed 100'],
      validate: {
        validator: isInteger,
        message: 'Cart item quantity must be an integer'
      }
    },
    addedAt: {
      type: Date,
      required: true,
      default: Date.now
    }
  },
  { _id: false }
);

const cartSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required for cart']
    },
    items: {
      type: [cartItemSchema],
      required: true,
      default: [],
      validate: [
        {
          validator: (arr) => Array.isArray(arr) && arr.length <= 100,
          message: 'Cart cannot contain more than 100 distinct items'
        },
        {
          validator: (arr) => {
            const ids = arr.map((item) => String(item.product));
            return ids.length === new Set(ids).size;
          },
          message: 'Cart cannot contain duplicate product entries'
        }
      ]
    },
    appliedCoupon: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Coupon',
      default: null
    }
  },
  {
    collection: 'carts',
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
cartSchema.index({ user: 1 }, { unique: true });
cartSchema.index({ updatedAt: 1 });

export const Cart = mongoose.models.Cart || mongoose.model('Cart', cartSchema);
export default Cart;
