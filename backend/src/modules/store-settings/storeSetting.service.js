import { StoreSetting, STORE_SETTING_SINGLETON_KEY } from './storeSetting.model.js';
import {
  serializePublicStoreSettings,
  serializeAdminStoreSettings
} from './storeSetting.serializer.js';
import { SENSITIVE_SETTING_KEYS } from './storeSetting.validation.js';
import { roundCurrency, normalizeEgyptianPhone } from '../../utils/validators.js';
import { AppError } from '../../utils/AppError.js';

class StoreSettingService {
  /**
   * Retrieve the singleton StoreSetting document (key = 'default')
   */
  async getSingletonDoc() {
    const doc = await StoreSetting.findOne({ key: STORE_SETTING_SINGLETON_KEY });
    if (!doc) {
      throw new AppError(
        'إعدادات المتجر غير مهيأة، يرجى تشغيل بذور الإعدادات / Store settings singleton is not initialized',
        500
      );
    }
    return doc;
  }

  /**
   * Public: Return allowlisted storefront settings
   */
  async getPublicSettings() {
    const doc = await this.getSingletonDoc();
    return serializePublicStoreSettings(doc);
  }

  /**
   * Admin: Return full store settings
   */
  async getAdminSettings() {
    const doc = await this.getSingletonDoc();
    await doc.populate('updatedBy', 'fullName email role');
    return serializeAdminStoreSettings(doc);
  }

  /**
   * Admin / Super Admin: Partial update of store settings with role-based restrictions.
   * - General storefront settings (storeName, storeEnglishName, slogan, description, contact, socialLinks, specialOfferBanner): admin & super_admin
   * - Sensitive financial & shipping settings (instaPay, cashOnDeliveryEnabled, shipping): super_admin ONLY
   */
  async updateSettings(actingUser, payload) {
    const touchesSensitive = SENSITIVE_SETTING_KEYS.some(
      (key) => payload[key] !== undefined
    );

    if (touchesSensitive && actingUser.role !== 'super_admin') {
      throw new AppError(
        'تعديل إعدادات الدفع والشحن مقتصر على المدير العام (Super Admin) فقط / Modifying payment or shipping settings is restricted to Super Admin',
        403
      );
    }

    const doc = await this.getSingletonDoc();

    // 1. Top-level Store Info
    if (payload.storeName !== undefined) doc.storeName = payload.storeName.trim();
    if (payload.storeEnglishName !== undefined) doc.storeEnglishName = payload.storeEnglishName.trim();
    if (payload.slogan !== undefined) doc.slogan = String(payload.slogan).trim();
    if (payload.description !== undefined) doc.description = String(payload.description).trim();

    // 2. Contact Details (preserve unspecified nested fields)
    if (payload.contact !== undefined) {
      const c = payload.contact;
      if (c.whatsappNumber !== undefined) {
        const cleaned = String(c.whatsappNumber).trim();
        if (cleaned) {
          const norm = normalizeEgyptianPhone(cleaned);
          doc.contact.whatsappNumber = norm.startsWith('01') ? `2${norm}` : cleaned;
        } else {
          doc.contact.whatsappNumber = '';
        }
      }
      if (c.displayWhatsappNumber !== undefined) {
        doc.contact.displayWhatsappNumber = c.displayWhatsappNumber
          ? normalizeEgyptianPhone(c.displayWhatsappNumber)
          : '';
      }
      if (c.supportPhone !== undefined) {
        doc.contact.supportPhone = c.supportPhone
          ? normalizeEgyptianPhone(c.supportPhone)
          : '';
      }
      if (c.email !== undefined) doc.contact.email = String(c.email).trim().toLowerCase();
      if (c.address !== undefined) doc.contact.address = String(c.address).trim();
      if (c.workingHours !== undefined) doc.contact.workingHours = String(c.workingHours).trim();
    }

    // 3. Social Links (preserve unspecified nested fields)
    if (payload.socialLinks !== undefined) {
      const sl = payload.socialLinks;
      for (const k of ['facebook', 'instagram', 'tiktok', 'telegram']) {
        if (sl[k] !== undefined) {
          doc.socialLinks[k] = String(sl[k]).trim();
        }
      }
    }

    // 4. Promotional Banner (preserve unspecified nested fields)
    if (payload.specialOfferBanner !== undefined) {
      const b = payload.specialOfferBanner;
      if (b.isActive !== undefined) doc.specialOfferBanner.isActive = Boolean(b.isActive);
      if (b.badgeText !== undefined) doc.specialOfferBanner.badgeText = String(b.badgeText).trim();
      if (b.title !== undefined) doc.specialOfferBanner.title = String(b.title).trim();
      if (b.subtitle !== undefined) doc.specialOfferBanner.subtitle = String(b.subtitle).trim();
      if (b.discountLabel !== undefined) doc.specialOfferBanner.discountLabel = String(b.discountLabel).trim();
      if (b.endsAt !== undefined) doc.specialOfferBanner.endsAt = b.endsAt ? new Date(b.endsAt) : null;
      if (b.ctaLink !== undefined) doc.specialOfferBanner.ctaLink = String(b.ctaLink).trim();
    }

    // 5. Sensitive Payment Settings (super_admin only)
    if (payload.instaPay !== undefined) {
      const ip = payload.instaPay;
      if (ip.enabled !== undefined) doc.instaPay.enabled = Boolean(ip.enabled);
      if (ip.username !== undefined) doc.instaPay.username = String(ip.username).trim();
      if (ip.accountHolderName !== undefined) doc.instaPay.accountHolderName = String(ip.accountHolderName).trim();
      if (ip.bankName !== undefined) doc.instaPay.bankName = String(ip.bankName).trim();
      if (ip.phone !== undefined) {
        doc.instaPay.phone = ip.phone ? normalizeEgyptianPhone(ip.phone) : '';
      }
      if (ip.instructions !== undefined) doc.instaPay.instructions = String(ip.instructions).trim();
    }

    if (payload.cashOnDeliveryEnabled !== undefined) {
      doc.cashOnDeliveryEnabled = Boolean(payload.cashOnDeliveryEnabled);
    }

    // 6. Sensitive Shipping Configuration (super_admin only)
    if (payload.shipping !== undefined) {
      const sh = payload.shipping;
      if (sh.defaultFee !== undefined) doc.shipping.defaultFee = roundCurrency(sh.defaultFee);
      if (sh.freeShippingThreshold !== undefined) {
        doc.shipping.freeShippingThreshold = roundCurrency(sh.freeShippingThreshold);
      }
      if (sh.estimatedDays !== undefined) doc.shipping.estimatedDays = String(sh.estimatedDays).trim();

      if (Array.isArray(sh.governorateRates)) {
        for (const govUpdate of sh.governorateRates) {
          const govId = govUpdate.id.trim().toLowerCase();
          const targetGov = doc.shipping.governorateRates.find((g) => g.id === govId);
          if (!targetGov) {
            throw new AppError(
              `المحافظة "${govId}" غير موجودة في قائمة المحافظات المعتمدة / Invalid governorate ID: ${govId}`,
              400
            );
          }
          if (govUpdate.fee !== undefined) targetGov.fee = roundCurrency(govUpdate.fee);
          if (govUpdate.name !== undefined) targetGov.name = String(govUpdate.name).trim();
          if (govUpdate.isActive !== undefined) targetGov.isActive = Boolean(govUpdate.isActive);
        }
      }
    }

    doc.updatedBy = actingUser._id;
    await doc.save();

    console.info(
      `[StoreSettings] Updated by ${actingUser.role} (${actingUser._id}) — sections: ${Object.keys(payload).join(', ')}`
    );

    await doc.populate('updatedBy', 'fullName email role');
    return serializeAdminStoreSettings(doc);
  }
}

export const storeSettingService = new StoreSettingService();
