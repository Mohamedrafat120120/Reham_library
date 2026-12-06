import mongoose from 'mongoose';
import { EMAIL_REGEX, roundCurrency } from '../../utils/validators.js';

export const STORE_SETTING_SINGLETON_KEY = 'default';

const contactSchema = new mongoose.Schema(
  {
    whatsappNumber: { type: String, trim: true, default: '' },
    displayWhatsappNumber: { type: String, trim: true, default: '' },
    supportPhone: { type: String, trim: true, default: '' },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      validate: {
        validator: (val) => !val || EMAIL_REGEX.test(val),
        message: 'Invalid store contact email'
      },
      default: ''
    },
    address: { type: String, trim: true, default: '' },
    workingHours: { type: String, trim: true, default: '' }
  },
  { _id: false }
);

const instaPaySchema = new mongoose.Schema(
  {
    enabled: { type: Boolean, required: true, default: true },
    username: { type: String, trim: true, default: '' },
    accountHolderName: { type: String, trim: true, default: '' },
    bankName: { type: String, trim: true, default: '' },
    phone: { type: String, trim: true, default: '' },
    instructions: { type: String, trim: true, default: '' }
  },
  { _id: false }
);

const governorateRateSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: [true, 'Governorate ID is required'],
      trim: true,
      lowercase: true
    },
    name: {
      type: String,
      required: [true, 'Governorate name is required'],
      trim: true
    },
    fee: {
      type: Number,
      required: [true, 'Governorate shipping fee (EGP) is required'],
      min: [0, 'Shipping fee cannot be negative'],
      set: roundCurrency
    },
    isActive: {
      type: Boolean,
      required: true,
      default: true
    }
  },
  { _id: false }
);

const shippingSchema = new mongoose.Schema(
  {
    defaultFee: {
      type: Number,
      required: true,
      default: 45,
      min: [0, 'Default shipping fee cannot be negative'],
      set: roundCurrency
    },
    freeShippingThreshold: {
      type: Number,
      required: true,
      default: 500,
      min: [0, 'Free shipping threshold cannot be negative'],
      set: roundCurrency
    },
    estimatedDays: {
      type: String,
      trim: true,
      default: '2 - 4 أيام عمل'
    },
    governorateRates: {
      type: [governorateRateSchema],
      required: true,
      default: [],
      validate: {
        validator: (arr) => {
          const ids = arr.map((g) => g.id);
          return ids.length === new Set(ids).size;
        },
        message: 'governorateRates cannot contain duplicate governorate IDs'
      }
    }
  },
  { _id: false }
);

const socialLinksSchema = new mongoose.Schema(
  {
    facebook: { type: String, trim: true, default: '' },
    instagram: { type: String, trim: true, default: '' },
    tiktok: { type: String, trim: true, default: '' },
    telegram: { type: String, trim: true, default: '' }
  },
  { _id: false }
);

const specialOfferBannerSchema = new mongoose.Schema(
  {
    isActive: { type: Boolean, required: true, default: false },
    badgeText: { type: String, trim: true, default: '' },
    title: { type: String, trim: true, default: '' },
    subtitle: { type: String, trim: true, default: '' },
    discountLabel: { type: String, trim: true, default: '' },
    endsAt: { type: Date, default: null },
    ctaLink: { type: String, trim: true, default: '/books?filter=offers' }
  },
  { _id: false }
);

const storeSettingSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      enum: {
        values: [STORE_SETTING_SINGLETON_KEY],
        message: 'StoreSetting is a singleton and key must be "default"'
      },
      default: STORE_SETTING_SINGLETON_KEY,
      immutable: true
    },
    storeName: {
      type: String,
      required: [true, 'Store name is required'],
      trim: true,
      maxlength: [100, 'Store name cannot exceed 100 characters'],
      default: 'مكتبة ريهام'
    },
    storeEnglishName: {
      type: String,
      required: [true, 'Store English name is required'],
      trim: true,
      maxlength: [100, 'Store English name cannot exceed 100 characters'],
      default: 'Reham Stationery'
    },
    slogan: {
      type: String,
      trim: true,
      maxlength: [200, 'Slogan cannot exceed 200 characters'],
      default: ''
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
      default: ''
    },
    contact: {
      type: contactSchema,
      required: true,
      default: () => ({})
    },
    instaPay: {
      type: instaPaySchema,
      required: true,
      default: () => ({ enabled: true })
    },
    // Cash on delivery MUST remain disabled by default
    cashOnDeliveryEnabled: {
      type: Boolean,
      required: true,
      default: false
    },
    shipping: {
      type: shippingSchema,
      required: true,
      default: () => ({
        defaultFee: 45,
        freeShippingThreshold: 500,
        estimatedDays: '2 - 4 أيام عمل',
        governorateRates: []
      })
    },
    socialLinks: {
      type: socialLinksSchema,
      default: () => ({})
    },
    specialOfferBanner: {
      type: specialOfferBannerSchema,
      default: () => ({})
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    }
  },
  {
    collection: 'store_settings',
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

// Singleton unique index
storeSettingSchema.index({ key: 1 }, { unique: true });

export const StoreSetting =
  mongoose.models.StoreSetting ||
  mongoose.model('StoreSetting', storeSettingSchema);

export default StoreSetting;
