import { settingsApi } from './api/settings.api';
import { STORE_CONFIG } from '../config/storeConfig';

let cachedSettings = null;

/**
 * Settings Service Layer (Connected to /api/v1/store/settings with STORE_CONFIG fallback)
 */
export const settingsService = {
  async getStoreSettings(forceRefresh = false) {
    if (cachedSettings && !forceRefresh) {
      return cachedSettings;
    }
    try {
      const res = await settingsApi.getPublicSettings();
      const s = res.data?.settings;
      if (s) {
        cachedSettings = {
          ...STORE_CONFIG,
          ...s,
          whatsappNumber: s.contact?.whatsappNumber || STORE_CONFIG.whatsappNumber,
          displayWhatsappNumber: s.contact?.displayWhatsappNumber || STORE_CONFIG.displayWhatsappNumber,
          supportPhone: s.contact?.supportPhone || STORE_CONFIG.supportPhone,
          email: s.contact?.email || STORE_CONFIG.email,
          address: s.contact?.address || STORE_CONFIG.address,
          workingHours: s.contact?.workingHours || STORE_CONFIG.workingHours
        };
        return cachedSettings;
      }
    } catch (err) {
      console.warn('Failed to load live store settings, using fallback config:', err.message);
    }
    return STORE_CONFIG;
  },

  async getGovernorates() {
    const settings = await this.getStoreSettings();
    return settings.shipping?.governorateRates || STORE_CONFIG.shipping.governorateRates;
  },

  async calculateShippingFee(governorateId, subtotal = 0) {
    const settings = await this.getStoreSettings();
    const shipping = settings.shipping || STORE_CONFIG.shipping;

    if (shipping.freeShippingThreshold > 0 && subtotal >= shipping.freeShippingThreshold) {
      return 0;
    }

    const gov = (shipping.governorateRates || []).find((g) => g.id === governorateId);
    return gov ? gov.fee : shipping.defaultFee;
  }
};
