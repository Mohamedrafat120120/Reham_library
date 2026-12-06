/**
 * Default Store Settings Seed Data
 * Single Source of Truth: backend/docs/DATABASE_DESIGN.md (Section 5.10)
 * Financial & shipping rates mirror reham_store/src/config/storeConfig.js exactly (all values in EGP).
 */

import { STORE_SETTING_SINGLETON_KEY } from '../../modules/store-settings/storeSetting.model.js';

export const DEFAULT_STORE_SETTINGS = {
  key: STORE_SETTING_SINGLETON_KEY,
  storeName: 'مكتبة ريهام',
  storeEnglishName: 'Reham Stationery',
  slogan: 'أدوات مكتبية - هدايا - لعب أطفال',
  description:
    'وجهتك الأولى لاقتناء أرقى الأدوات المكتبية، المدرسية، الهدايا، لعب الأطفال، وأفضل الكتب والروايات مع شحن لجميع المحافظات وتأكيد فوري عبر واتساب ودفع إنستاباي.',
  contact: {
    whatsappNumber: '201012345678',
    displayWhatsappNumber: '01012345678',
    supportPhone: '01012345678',
    email: 'contact@rehambookstore.com',
    address: 'مصر - متجر إلكتروني مع خدمة الشحن لجميع المحافظات',
    workingHours: 'يومياً من 9:00 صباحاً حتى 11:00 مساءً'
  },
  instaPay: {
    enabled: true,
    username: 'reham.store@instapay',
    accountHolderName: 'مكتبة ريهام لخدمات النشر والتوزيع',
    bankName: 'البنك الأهلي المصري / بنك مصر',
    phone: '01012345678',
    instructions:
      "بعد إتمام التحويل عبر تطبيق InstaPay، يرجى الضغط على زر 'تأكيد الطلب عبر WhatsApp' لإرسال تفاصيل طلبك ولقطة شاشة التحويل لتأكيد الشحن فوراً."
  },
  // Approved rule: Cash on delivery MUST remain disabled by default
  cashOnDeliveryEnabled: false,
  shipping: {
    defaultFee: 45,
    freeShippingThreshold: 500,
    estimatedDays: '2 - 4 أيام عمل',
    governorateRates: [
      { id: 'cairo', name: 'القاهرة', fee: 35, isActive: true },
      { id: 'giza', name: 'الجيزة', fee: 35, isActive: true },
      { id: 'alexandria', name: 'الإسكندرية', fee: 40, isActive: true },
      { id: 'dakahlia', name: 'الدقهلية', fee: 40, isActive: true },
      { id: 'damietta', name: 'دمياط', fee: 40, isActive: true },
      { id: 'gharbia', name: 'الغربية', fee: 40, isActive: true },
      { id: 'sharqia', name: 'الشرقية', fee: 40, isActive: true },
      { id: 'monufia', name: 'المنوفية', fee: 40, isActive: true },
      { id: 'qalyubia', name: 'القليوبية', fee: 40, isActive: true },
      { id: 'kafr_elsheikh', name: 'كفر الشيخ', fee: 45, isActive: true },
      { id: 'beheira', name: 'البحيرة', fee: 45, isActive: true },
      { id: 'ismailia', name: 'الإسماعيلية', fee: 45, isActive: true },
      { id: 'suez', name: 'السويس', fee: 45, isActive: true },
      { id: 'port_said', name: 'بورسعيد', fee: 45, isActive: true },
      { id: 'fayoum', name: 'الفيوم', fee: 50, isActive: true },
      { id: 'beni_suef', name: 'بني سويف', fee: 50, isActive: true },
      { id: 'minya', name: 'المنيا', fee: 55, isActive: true },
      { id: 'assiut', name: 'أسيوط', fee: 55, isActive: true },
      { id: 'sohag', name: 'سوهاج', fee: 60, isActive: true },
      { id: 'qena', name: 'قنا', fee: 60, isActive: true },
      { id: 'luxor', name: 'الأقصر', fee: 65, isActive: true },
      { id: 'aswan', name: 'أسوان', fee: 65, isActive: true },
      { id: 'red_sea', name: 'البحر الأحمر', fee: 70, isActive: true },
      { id: 'matrouh', name: 'مطروح', fee: 70, isActive: true },
      { id: 'new_valley', name: 'الوادي الجديد', fee: 75, isActive: true },
      { id: 'north_sinai', name: 'شمال سيناء', fee: 75, isActive: true },
      { id: 'south_sinai', name: 'جنوب سيناء', fee: 75, isActive: true }
    ]
  },
  socialLinks: {
    facebook: 'https://facebook.com',
    instagram: 'https://instagram.com',
    tiktok: 'https://tiktok.com',
    telegram: 'https://t.me'
  },
  specialOfferBanner: {
    isActive: true,
    badgeText: 'عروض خاصة ومحدودة',
    title: 'خصومات تصل حتى 25% على الأدوات المدرسية والكتب!',
    subtitle:
      'احصل على أقوى العروض للعودة للمدارس (Back To School)، تشكيلة الأدوات المكتبية، الهدايا، والروايات مع توصيل سريع لجميع المحافظات وتأكيد فوري عبر واتساب.',
    discountLabel: '25%',
    endsAt: null,
    ctaLink: '/books?filter=offers'
  }
};
