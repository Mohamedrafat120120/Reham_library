/**
 * StoreSetting Serializers
 *
 * Strictly separates public Storefront configuration from Admin metadata.
 */

export const serializePublicStoreSettings = (doc) => {
  if (!doc) return null;
  const s = typeof doc.toObject === 'function' ? doc.toObject() : doc;

  const activeGovernorates = Array.isArray(s.shipping?.governorateRates)
    ? s.shipping.governorateRates
        .filter((g) => g.isActive !== false)
        .map((g) => ({
          id: g.id,
          name: g.name,
          fee: g.fee
        }))
    : [];

  const bannerActive = Boolean(s.specialOfferBanner?.isActive);

  return {
    storeName: s.storeName,
    storeEnglishName: s.storeEnglishName,
    slogan: s.slogan || '',
    description: s.description || '',
    contact: {
      whatsappNumber: s.contact?.whatsappNumber || '',
      displayWhatsappNumber: s.contact?.displayWhatsappNumber || '',
      supportPhone: s.contact?.supportPhone || '',
      email: s.contact?.email || '',
      address: s.contact?.address || '',
      workingHours: s.contact?.workingHours || ''
    },
    socialLinks: {
      facebook: s.socialLinks?.facebook || '',
      instagram: s.socialLinks?.instagram || '',
      tiktok: s.socialLinks?.tiktok || '',
      telegram: s.socialLinks?.telegram || ''
    },
    instaPay: s.instaPay?.enabled !== false
      ? {
          enabled: true,
          username: s.instaPay?.username || '',
          accountHolderName: s.instaPay?.accountHolderName || '',
          bankName: s.instaPay?.bankName || '',
          phone: s.instaPay?.phone || '',
          instructions: s.instaPay?.instructions || ''
        }
      : { enabled: false },
    cashOnDeliveryEnabled: Boolean(s.cashOnDeliveryEnabled),
    shipping: {
      defaultFee: s.shipping?.defaultFee ?? 45,
      freeShippingThreshold: s.shipping?.freeShippingThreshold ?? 500,
      estimatedDays: s.shipping?.estimatedDays || '',
      governorateRates: activeGovernorates
    },
    // Return promotional banner strictly when active
    specialOfferBanner: bannerActive
      ? {
          isActive: true,
          badgeText: s.specialOfferBanner?.badgeText || '',
          title: s.specialOfferBanner?.title || '',
          subtitle: s.specialOfferBanner?.subtitle || '',
          discountLabel: s.specialOfferBanner?.discountLabel || '',
          endsAt: s.specialOfferBanner?.endsAt || null,
          ctaLink: s.specialOfferBanner?.ctaLink || '/books?filter=offers'
        }
      : null
  };
};

export const serializeAdminStoreSettings = (doc) => {
  if (!doc) return null;
  const s = typeof doc.toObject === 'function' ? doc.toObject() : doc;

  return {
    id: s._id?.toString(),
    key: s.key,
    storeName: s.storeName,
    storeEnglishName: s.storeEnglishName,
    slogan: s.slogan || '',
    description: s.description || '',
    contact: s.contact || {},
    instaPay: s.instaPay || {},
    cashOnDeliveryEnabled: Boolean(s.cashOnDeliveryEnabled),
    shipping: s.shipping || {},
    socialLinks: s.socialLinks || {},
    specialOfferBanner: s.specialOfferBanner || {},
    updatedBy: s.updatedBy || null,
    createdAt: s.createdAt,
    updatedAt: s.updatedAt
  };
};
