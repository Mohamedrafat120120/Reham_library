import crypto from 'crypto';
import { AdminInvitation } from './adminInvitation.model.js';
import { AppError } from '../../utils/AppError.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

/**
 * Create Admin Invitation (Super Admin Only)
 * POST /api/v1/admin/invitations
 */
export const createInvitation = asyncHandler(async (req, res, next) => {
  const { label, department, usageLimit = 1, expiresAt, customCode } = req.body;

  // Generate cryptographically random code or use secure custom uppercase code if provided
  const rawCode = customCode && typeof customCode === 'string' && customCode.trim().length >= 6
    ? customCode.trim().toUpperCase()
    : `REHAM-${crypto.randomBytes(4).toString('hex').toUpperCase()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

  const codeHash = AdminInvitation.hashInvitationCode(rawCode);

  // Check collision
  const existing = await AdminInvitation.findOne({ codeHash });
  if (existing) {
    return next(new AppError('كود الدعوة هذا موجود بالفعل، يرجى إعادة المحاولة / Invitation code collision, please retry.', 409));
  }

  const expDate = new Date(expiresAt);
  if (isNaN(expDate.getTime()) || expDate.getTime() <= Date.now()) {
    return next(new AppError('تاريخ انتهاء الصلاحية يجب أن يكون مستقبلياً / Expiration date must be in the future.', 400));
  }

  const invitation = await AdminInvitation.create({
    codeHash,
    label: (label || '').trim(),
    department: (department || 'إدارة العمليات').trim(),
    usageLimit: Number(usageLimit) || 1,
    timesUsed: 0,
    expiresAt: expDate,
    assignedRole: 'admin', // Strict security rule: Only 'admin' role can be invited
    isActive: true,
    createdBy: req.user._id
  });

  res.status(201).json({
    status: 'success',
    message: 'تم إنشاء كود الدعوة الإداري بنجاح / Admin invitation created successfully',
    data: {
      invitation: {
        id: invitation._id,
        label: invitation.label,
        department: invitation.department,
        assignedRole: invitation.assignedRole,
        usageLimit: invitation.usageLimit,
        timesUsed: invitation.timesUsed,
        expiresAt: invitation.expiresAt,
        isActive: invitation.isActive,
        createdAt: invitation.createdAt
      },
      // Plain code is displayed strictly ONCE upon creation to the Super Admin
      plainCode: rawCode,
      securityNotice: 'احتفظ بهذا الكود وأرسله للمسؤول المعني بشكل آمن؛ لن يظهر الكود النصي مرة أخرى / Store and deliver this plain code securely; it will not be displayed again.'
    }
  });
});

/**
 * List All Admin Invitations (Super Admin Only)
 * GET /api/v1/admin/invitations
 */
export const getAllInvitations = asyncHandler(async (req, res, next) => {
  const invitations = await AdminInvitation.find()
    .sort({ createdAt: -1 })
    .populate('createdBy', 'fullName email department');

  res.status(200).json({
    status: 'success',
    results: invitations.length,
    data: {
      invitations
    }
  });
});

/**
 * Revoke/Deactivate Invitation (Super Admin Only)
 * PATCH /api/v1/admin/invitations/:id/revoke
 */
export const revokeInvitation = asyncHandler(async (req, res, next) => {
  const invitation = await AdminInvitation.findById(req.params.id);

  if (!invitation) {
    return next(new AppError('كود الدعوة غير موجود / Invitation not found.', 404));
  }

  invitation.isActive = false;
  await invitation.save();

  res.status(200).json({
    status: 'success',
    message: 'تم إيقاف كود الدعوة بنجاح / Invitation revoked successfully',
    data: {
      invitation
    }
  });
});
