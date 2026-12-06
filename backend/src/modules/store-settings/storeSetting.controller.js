import { storeSettingService } from './storeSetting.service.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

/**
 * Public: Get Storefront public settings
 * GET /api/v1/store/settings
 */
export const getPublicStoreSettings = asyncHandler(async (req, res) => {
  const settings = await storeSettingService.getPublicSettings();

  res.status(200).json({
    status: 'success',
    data: {
      settings
    }
  });
});

/**
 * Admin: Get full store configuration
 * GET /api/v1/admin/settings
 */
export const getAdminStoreSettings = asyncHandler(async (req, res) => {
  const settings = await storeSettingService.getAdminSettings();

  res.status(200).json({
    status: 'success',
    data: {
      settings
    }
  });
});

/**
 * Admin / Super Admin: Partial update of store configuration
 * PATCH /api/v1/admin/settings
 */
export const updateAdminStoreSettings = asyncHandler(async (req, res) => {
  const settings = await storeSettingService.updateSettings(req.user, req.body);

  res.status(200).json({
    status: 'success',
    message: 'تم تحديث إعدادات المتجر بنجاح / Store settings updated successfully',
    data: {
      settings
    }
  });
});
