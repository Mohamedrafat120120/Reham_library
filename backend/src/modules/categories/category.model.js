import mongoose from 'mongoose';
import { isValidUrlOrPath, isInteger } from '../../utils/validators.js';

export const CATEGORY_GROUPS = Object.freeze([
  'school_office',
  'art_paper',
  'services_books',
  'seasonal_parties'
]);

const uiThemeSchema = new mongoose.Schema(
  {
    color: { type: String, trim: true, default: '' },
    bgColor: { type: String, trim: true, default: '' },
    textColor: { type: String, trim: true, default: '' },
    borderColor: { type: String, trim: true, default: '' }
  },
  { _id: false }
);

const categorySchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: [true, 'Canonical category code is required'],
      trim: true,
      lowercase: true,
      match: [/^[a-z0-9_]+$/, 'Category code must be snake_case alphanumeric']
    },
    slug: {
      type: String,
      required: [true, 'Category slug is required'],
      trim: true,
      lowercase: true,
      match: [/^[a-z0-9-]+$/, 'Category slug must be kebab-case alphanumeric']
    },
    aliases: {
      type: [String],
      required: true,
      default: [],
      set: (values) => {
        if (!Array.isArray(values)) return [];
        const normalized = values
          .map((v) => String(v).trim().toLowerCase())
          .filter(Boolean);
        return [...new Set(normalized)];
      }
    },
    name: {
      type: String,
      required: [true, 'Arabic category name is required'],
      trim: true,
      minlength: [2, 'Category name must be at least 2 characters long'],
      maxlength: [100, 'Category name cannot exceed 100 characters']
    },
    shortName: {
      type: String,
      trim: true,
      maxlength: [60, 'Short name cannot exceed 60 characters'],
      default: ''
    },
    nameEn: {
      type: String,
      required: [true, 'English category name is required'],
      trim: true,
      minlength: [2, 'English category name must be at least 2 characters long'],
      maxlength: [100, 'English category name cannot exceed 100 characters']
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
      default: ''
    },
    image: {
      type: String,
      trim: true,
      default: '',
      validate: {
        validator: (val) => !val || isValidUrlOrPath(val),
        message: 'Category image must be a valid URL or relative path'
      }
    },
    icon: {
      type: String,
      trim: true,
      maxlength: [50, 'Icon identifier cannot exceed 50 characters'],
      default: 'BookOpen'
    },
    subcategories: {
      type: [String],
      required: true,
      default: [],
      set: (values) => {
        if (!Array.isArray(values)) return [];
        const cleaned = values.map((v) => String(v).trim()).filter(Boolean);
        return [...new Set(cleaned)];
      }
    },
    group: {
      type: String,
      required: true,
      enum: {
        values: CATEGORY_GROUPS,
        message: 'Category group must be one of: school_office, art_paper, services_books, seasonal_parties'
      },
      default: 'school_office'
    },
    badge: {
      type: String,
      trim: true,
      maxlength: [60, 'Badge cannot exceed 60 characters'],
      default: ''
    },
    uiTheme: {
      type: uiThemeSchema,
      default: () => ({})
    },
    featured: {
      type: Boolean,
      required: true,
      default: false
    },
    isServiceCategory: {
      type: Boolean,
      required: true,
      default: false
    },
    displayOrder: {
      type: Number,
      required: true,
      default: 0,
      min: [0, 'Display order cannot be negative'],
      validate: {
        validator: isInteger,
        message: 'Display order must be an integer'
      }
    },
    isActive: {
      type: Boolean,
      required: true,
      default: true
    }
  },
  {
    collection: 'categories',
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
categorySchema.index({ code: 1 }, { unique: true });
categorySchema.index({ slug: 1 }, { unique: true });
categorySchema.index({ aliases: 1 });
categorySchema.index({ isActive: 1, featured: 1, displayOrder: 1 });
categorySchema.index({ group: 1, isActive: 1 });
categorySchema.index(
  {
    name: 'text',
    nameEn: 'text',
    description: 'text',
    subcategories: 'text'
  },
  { name: 'category_text_search_idx' }
);

export const Category =
  mongoose.models.Category || mongoose.model('Category', categorySchema);

export default Category;
