import mongoose from 'mongoose';

const wishlistItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: [true, 'Product reference is required for wishlist item']
    },
    addedAt: {
      type: Date,
      required: true,
      default: Date.now
    }
  },
  { _id: false }
);

const wishlistSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required for wishlist']
    },
    items: {
      type: [wishlistItemSchema],
      required: true,
      default: [],
      validate: {
        validator: (arr) => {
          const ids = arr.map((item) => String(item.product));
          return ids.length === new Set(ids).size;
        },
        message: 'Wishlist cannot contain duplicate product entries'
      }
    }
  },
  {
    collection: 'wishlists',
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
wishlistSchema.index({ user: 1 }, { unique: true });
wishlistSchema.index({ 'items.product': 1 });

export const Wishlist =
  mongoose.models.Wishlist || mongoose.model('Wishlist', wishlistSchema);

export default Wishlist;
