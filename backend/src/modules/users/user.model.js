import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import {
  EMAIL_REGEX,
  normalizeEgyptianPhone,
  isValidEgyptianPhone
} from '../../utils/validators.js';

const BCRYPT_HASH_REGEX = /^\$2[aby]\$\d{2}\$/;
const BCRYPT_SALT_ROUNDS = 12;

export const USER_ROLES = Object.freeze(['customer', 'admin', 'super_admin']);

const passwordResetSchema = new mongoose.Schema(
  {
    codeHash: {
      type: String,
      select: false,
      default: null
    },
    expiresAt: {
      type: Date,
      default: null
    },
    attempts: {
      type: Number,
      default: 0,
      min: [0, 'Reset attempts cannot be negative'],
      max: [5, 'Maximum reset attempts exceeded']
    }
  },
  { _id: false }
);

const defaultShippingAddressSchema = new mongoose.Schema(
  {
    governorateId: {
      type: String,
      trim: true,
      lowercase: true,
      default: ''
    },
    governorateName: {
      type: String,
      trim: true,
      default: ''
    },
    city: {
      type: String,
      trim: true,
      maxlength: [100, 'City name cannot exceed 100 characters'],
      default: ''
    },
    address: {
      type: String,
      trim: true,
      maxlength: [500, 'Address cannot exceed 500 characters'],
      default: ''
    },
    whatsapp: {
      type: String,
      set: normalizeEgyptianPhone,
      validate: {
        validator: (val) => !val || isValidEgyptianPhone(val),
        message: 'WhatsApp number must be a valid 11-digit Egyptian mobile number'
      },
      default: undefined
    }
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [3, 'Full name must be at least 3 characters long'],
      maxlength: [100, 'Full name cannot exceed 100 characters']
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      trim: true,
      lowercase: true,
      validate: {
        validator: (val) => EMAIL_REGEX.test(val),
        message: 'Please provide a valid email address'
      }
    },
    phone: {
      type: String,
      set: normalizeEgyptianPhone,
      required: [
        function () {
          return this.role === 'customer';
        },
        'Phone number is required for customer accounts'
      ],
      validate: {
        validator: (val) => !val || isValidEgyptianPhone(val),
        message: 'Please provide a valid Egyptian mobile number (010, 011, 012, or 015 followed by 8 digits)'
      }
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters long'],
      select: false
    },
    role: {
      type: String,
      required: true,
      enum: {
        values: USER_ROLES,
        message: 'Role must be one of: customer, admin, super_admin'
      },
      default: 'customer'
    },
    department: {
      type: String,
      trim: true,
      maxlength: [100, 'Department cannot exceed 100 characters'],
      default: null
    },
    invitation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AdminInvitation',
      default: null
    },
    isActive: {
      type: Boolean,
      required: true,
      default: true
    },
    lastLoginAt: {
      type: Date,
      default: null
    },
    passwordReset: {
      type: passwordResetSchema,
      default: () => ({})
    },
    passwordChangedAt: {
      type: Date,
      default: null
    },
    defaultShippingAddress: {
      type: defaultShippingAddressSchema,
      default: null
    }
  },
  {
    collection: 'users',
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        delete ret.password;
        if (ret.passwordReset) {
          delete ret.passwordReset.codeHash;
        }
        delete ret.__v;
        return ret;
      }
    },
    toObject: {
      transform: (_doc, ret) => {
        delete ret.password;
        if (ret.passwordReset) {
          delete ret.passwordReset.codeHash;
        }
        delete ret.__v;
        return ret;
      }
    }
  }
);

// Hash password automatically before saving when modified
userSchema.pre('save', async function () {
  if (!this.isModified('password') || !this.password) {
    return;
  }

  if (!BCRYPT_HASH_REGEX.test(this.password)) {
    this.password = await bcrypt.hash(this.password, BCRYPT_SALT_ROUNDS);
  }

  if (!this.isNew) {
    this.passwordChangedAt = new Date(Date.now() - 1000);
  }
});

// Compare plain candidate password with bcrypt hash
userSchema.methods.correctPassword = async function (candidatePassword, userPassword) {
  return await bcrypt.compare(candidatePassword, userPassword || this.password);
};

// Check if password was changed after a JWT token was issued
userSchema.methods.changedPasswordAfter = function (JWTTimestamp) {
  if (this.passwordChangedAt) {
    const changedTimestamp = parseInt(this.passwordChangedAt.getTime() / 1000, 10);
    return JWTTimestamp < changedTimestamp;
  }
  return false;
};

// Indexes
userSchema.index({ email: 1 }, { unique: true });
userSchema.index(
  { phone: 1 },
  {
    unique: true,
    partialFilterExpression: { phone: { $type: 'string' } }
  }
);
userSchema.index({ role: 1, isActive: 1 });

export const User = mongoose.models.User || mongoose.model('User', userSchema);
export default User;
