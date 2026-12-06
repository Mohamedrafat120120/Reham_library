import mongoose from 'mongoose';
import {
  isValidUrlOrPath,
  isInteger,
  roundCurrency
} from '../../utils/validators.js';

export const PRODUCT_TYPES = Object.freeze([
  'book',
  'stationery',
  'supply',
  'gift',
  'service'
]);

export const PRODUCT_STATUSES = Object.freeze([
  'active',
  'draft',
  'out_of_stock',
  'archived'
]);

const specificationsSchema = new mongoose.Schema(
  {
    author: { type: String, trim: true, default: '' },
    publisher: { type: String, trim: true, default: '' },
    pages: {
      type: Number,
      min: [1, 'Pages must be at least 1'],
      validate: {
        validator: (val) => val === null || val === undefined || isInteger(val),
        message: 'Pages must be an integer'
      },
      default: null
    },
    language: { type: String, trim: true, default: '' },
    publishYear: { type: String, trim: true, default: '' },
    coverType: { type: String, trim: true, default: '' },
    isbn: { type: String, trim: true, default: '' },
    edition: { type: String, trim: true, default: '' },
    brand: { type: String, trim: true, default: '' },
    dimensions: { type: String, trim: true, default: '' },
    color: { type: String, trim: true, default: '' },
    material: { type: String, trim: true, default: '' }
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      minlength: [2, 'Product name must be at least 2 characters long'],
      maxlength: [200, 'Product name cannot exceed 200 characters']
    },
    slug: {
      type: String,
      required: [true, 'Product slug is required'],
      trim: true,
      lowercase: true
    },
    sku: {
      type: String,
      trim: true,
      uppercase: true,
      maxlength: [50, 'SKU cannot exceed 50 characters'],
      set: (val) => {
        if (val === null || val === undefined) return undefined;
        const cleaned = String(val).trim().toUpperCase();
        return cleaned === '' ? undefined : cleaned;
      }
    },
    productType: {
      type: String,
      required: true,
      enum: {
        values: PRODUCT_TYPES,
        message: 'productType must be one of: book, stationery, supply, gift, service'
      },
      default: 'stationery'
    },
    description: {
      type: String,
      trim: true,
      maxlength: [3000, 'Description cannot exceed 3000 characters'],
      default: ''
    },
    images: {
      type: [String],
      required: true,
      default: [],
      validate: [
        {
          validator: (arr) => Array.isArray(arr) && arr.length <= 10,
          message: 'A product cannot have more than 10 images'
        },
        {
          validator: (arr) => arr.every((url) => isValidUrlOrPath(url)),
          message: 'All product images must be valid URL strings or relative paths'
        },
        {
          validator: function (arr) {
            if (this.status === 'active') {
              return Array.isArray(arr) && arr.length >= 1;
            }
            return true;
          },
          message: 'Active products must include at least one image URL'
        }
      ]
    },
    // Canonical EGP base/original price
    price: {
      type: Number,
      required: [true, 'Product base price (EGP) is required'],
      min: [0, 'Product price cannot be negative'],
      set: roundCurrency,
      validate: {
        validator: function (val) {
          if (this.status === 'active') {
            return val > 0;
          }
          return true;
        },
        message: 'Active products must have a base price greater than 0 EGP'
      }
    },
    // Canonical EGP discounted selling price (must be strictly lower than price)
    discountPrice: {
      type: Number,
      default: null,
      min: [0, 'Discount price cannot be negative'],
      set: (val) => (val === null || val === undefined || val === '' ? null : roundCurrency(Number(val))),
      validate: {
        validator: function (val) {
          if (val === null || val === undefined) return true;
          const basePrice =
            typeof this.price === 'number'
              ? this.price
              : this.getUpdate?.()?.$set?.price ?? this.getUpdate?.()?.price;
          if (typeof basePrice !== 'number') return true;
          return val < basePrice;
        },
        message: 'discountPrice must be strictly lower than price'
      }
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category reference is required']
    },
    subcategory: {
      type: String,
      trim: true,
      maxlength: [100, 'Subcategory cannot exceed 100 characters'],
      default: ''
    },
    stockQuantity: {
      type: Number,
      required: true,
      default: 0,
      min: [0, 'Stock quantity cannot be negative'],
      validate: {
        validator: isInteger,
        message: 'Stock quantity must be an integer'
      }
    },
    lowStockThreshold: {
      type: Number,
      required: true,
      default: 5,
      min: [0, 'Low stock threshold cannot be negative'],
      validate: {
        validator: isInteger,
        message: 'Low stock threshold must be an integer'
      }
    },
    trackInventory: {
      type: Boolean,
      required: true,
      default: true
    },
    status: {
      type: String,
      required: true,
      enum: {
        values: PRODUCT_STATUSES,
        message: 'Status must be one of: active, draft, out_of_stock, archived'
      },
      default: 'active'
    },
    author: {
      type: String,
      trim: true,
      maxlength: [150, 'Author name cannot exceed 150 characters'],
      default: ''
    },
    specifications: {
      type: specificationsSchema,
      default: null
    },
    badge: {
      type: String,
      trim: true,
      maxlength: [50, 'Badge cannot exceed 50 characters'],
      default: ''
    },
    isFeatured: {
      type: Boolean,
      required: true,
      default: false
    },
    isBestSeller: {
      type: Boolean,
      required: true,
      default: false
    },
    isNewArrival: {
      type: Boolean,
      required: true,
      default: false
    },
    isSpecialOffer: {
      type: Boolean,
      required: true,
      default: false
    },
    ratingAverage: {
      type: Number,
      required: true,
      default: 0,
      min: [0, 'Rating average cannot be negative'],
      max: [5, 'Rating average cannot exceed 5'],
      set: (val) => (typeof val === 'number' ? Math.round(val * 100) / 100 : val)
    },
    reviewsCount: {
      type: Number,
      required: true,
      default: 0,
      min: [0, 'Reviews count cannot be negative'],
      validate: {
        validator: isInteger,
        message: 'Reviews count must be an integer'
      }
    },
    soldCount: {
      type: Number,
      required: true,
      default: 0,
      min: [0, 'Sold count cannot be negative'],
      validate: {
        validator: isInteger,
        message: 'Sold count must be an integer'
      }
    }
  },
  {
    collection: 'products',
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret) => {
        delete ret.__v;
        return ret;
      }
    },
    toObject: {
      virtuals: true,
      transform: (_doc, ret) => {
        delete ret.__v;
        return ret;
      }
    }
  }
);

// Schema invariant: Printing/service products never track physical inventory
productSchema.pre('validate', function () {
  if (this.productType === 'service') {
    this.trackInventory = false;
  }
});

// Virtuals (read-only derived properties)
productSchema.virtual('effectivePrice').get(function () {
  if (
    this.discountPrice !== null &&
    this.discountPrice !== undefined &&
    this.discountPrice < this.price
  ) {
    return this.discountPrice;
  }
  return this.price;
});

productSchema.virtual('discountPercentage').get(function () {
  if (
    this.discountPrice !== null &&
    this.discountPrice !== undefined &&
    this.price > 0 &&
    this.discountPrice < this.price
  ) {
    return Math.round(((this.price - this.discountPrice) / this.price) * 100);
  }
  return 0;
});

productSchema.virtual('isLowStock').get(function () {
  return (
    this.trackInventory &&
    this.stockQuantity > 0 &&
    this.stockQuantity <= this.lowStockThreshold
  );
});

productSchema.virtual('isInStock').get(function () {
  return !this.trackInventory || this.stockQuantity > 0;
});

// Indexes
productSchema.index({ slug: 1 }, { unique: true });
productSchema.index(
  { sku: 1 },
  {
    unique: true,
    partialFilterExpression: { sku: { $type: 'string' } }
  }
);
productSchema.index({ category: 1, status: 1, subcategory: 1 });
productSchema.index({ status: 1, price: 1 });
productSchema.index({ status: 1, discountPrice: 1 });
productSchema.index({ status: 1, isFeatured: 1 });
productSchema.index({ status: 1, isBestSeller: 1, reviewsCount: -1 });
productSchema.index({ status: 1, isNewArrival: 1, createdAt: -1 });
productSchema.index({ status: 1, isSpecialOffer: 1 });
productSchema.index({ status: 1, trackInventory: 1, stockQuantity: 1 });
productSchema.index({ status: 1, ratingAverage: -1 });
productSchema.index(
  {
    name: 'text',
    author: 'text',
    description: 'text',
    sku: 'text',
    subcategory: 'text'
  },
  { name: 'product_text_search_idx' }
);

export const Product =
  mongoose.models.Product || mongoose.model('Product', productSchema);

export default Product;
