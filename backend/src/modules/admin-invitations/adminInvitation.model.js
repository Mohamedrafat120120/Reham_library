import crypto from 'crypto';
import mongoose from 'mongoose';
import { SHA256_HEX_REGEX, isInteger } from '../../utils/validators.js';

export const INVITATION_ASSIGNED_ROLES = Object.freeze(['admin']);

const adminInvitationSchema = new mongoose.Schema(
  {
    codeHash: {
      type: String,
      required: [true, 'Hashed invitation code is required'],
      trim: true,
      lowercase: true,
      validate: {
        validator: (val) => SHA256_HEX_REGEX.test(val),
        message: 'Invitation code must be stored as a 64-character lowercase SHA-256/HMAC hex digest, never plain text'
      },
      select: false
    },
    label: {
      type: String,
      trim: true,
      maxlength: [100, 'Invitation label cannot exceed 100 characters'],
      default: ''
    },
    assignedRole: {
      type: String,
      required: true,
      enum: {
        values: INVITATION_ASSIGNED_ROLES,
        message: 'Invitation assignedRole can only be admin (super_admin must be created via secure bootstrap)'
      },
      default: 'admin'
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      trim: true,
      maxlength: [100, 'Department cannot exceed 100 characters'],
      default: 'إدارة العمليات'
    },
    usageLimit: {
      type: Number,
      required: true,
      default: 1,
      min: [1, 'Usage limit must be at least 1'],
      max: [100, 'Usage limit cannot exceed 100'],
      validate: {
        validator: isInteger,
        message: 'Usage limit must be an integer'
      }
    },
    timesUsed: {
      type: Number,
      required: true,
      default: 0,
      min: [0, 'timesUsed cannot be negative'],
      validate: [
        {
          validator: isInteger,
          message: 'timesUsed must be an integer'
        },
        {
          validator: function (val) {
            return val <= this.usageLimit;
          },
          message: 'timesUsed cannot exceed usageLimit'
        }
      ]
    },
    expiresAt: {
      type: Date,
      required: [true, 'Expiration date is required'],
      validate: {
        validator: function (val) {
          if (!this.isNew) return true;
          return val instanceof Date && val.getTime() > Date.now();
        },
        message: 'Expiration date must be strictly in the future'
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
      required: [true, 'Creator super_admin reference is required']
    }
  },
  {
    collection: 'admin_invitations',
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        delete ret.codeHash;
        delete ret.__v;
        return ret;
      }
    },
    toObject: {
      transform: (_doc, ret) => {
        delete ret.codeHash;
        delete ret.__v;
        return ret;
      }
    }
  }
);

// Indexes
adminInvitationSchema.index({ codeHash: 1 }, { unique: true });
adminInvitationSchema.index({ isActive: 1, expiresAt: 1 });

// Static helper to compute standard SHA-256 hash of plaintext invitation code
adminInvitationSchema.statics.hashInvitationCode = function (rawCode) {
  if (!rawCode || typeof rawCode !== 'string') return '';
  return crypto.createHash('sha256').update(rawCode.trim().toUpperCase()).digest('hex');
};

export const AdminInvitation =
  mongoose.models.AdminInvitation ||
  mongoose.model('AdminInvitation', adminInvitationSchema);

export default AdminInvitation;
