/**
 * Central Store Configuration
 * Easy to update, and prepared for future backend/API settings integration.
 */
export const STORE_CONFIG = {
  storeName: "مكتبة ريهام",
  storeEnglishName: "Reham Stationery",
  slogan: "أدوات مكتبية - هدايا - لعب أطفال",
  description: "وجهتك الأولى لاقتناء أرقى الأدوات المكتبية، المدرسية، الهدايا، لعب الأطفال، وأفضل الكتب والروايات مع شحن لجميع المحافظات وتأكيد فوري عبر واتساب ودفع إنستاباي.",
  
  // Official Contact & Ordering Channels
  // (Change these values to connect your real business numbers)
  whatsappNumber: "201012345678", // WhatsApp formatted number without '+' for API link
  displayWhatsappNumber: "01012345678",
  supportPhone: "01012345678",
  email: "contact@rehambookstore.com",
  address: "مصر - متجر إلكتروني مع خدمة الشحن لجميع المحافظات",
  workingHours: "يومياً من 9:00 صباحاً حتى 11:00 مساءً",

  // Payment Configuration (InstaPay Exclusively)
  instaPay: {
    username: "reham.store@instapay",
    accountHolderName: "مكتبة ريهام لخدمات النشر والتوزيع",
    bankName: "البنك الأهلي المصري / بنك مصر",
    phone: "01012345678",
    instructions: "بعد إتمام التحويل عبر تطبيق InstaPay، يرجى الضغط على زر 'تأكيد الطلب عبر WhatsApp' لإرسال تفاصيل طلبك ولقطة شاشة التحويل لتأكيد الشحن فوراً."
  },

  // Shipping Configuration
  shipping: {
    defaultFee: 45, // EGP
    freeShippingThreshold: 500, // EGP for free shipping banner
    estimatedDays: "2 - 4 أيام عمل",
    // Governorate specific rates
    governorateRates: [
      { id: "cairo", name: "القاهرة", fee: 35 },
      { id: "giza", name: "الجيزة", fee: 35 },
      { id: "alexandria", name: "الإسكندرية", fee: 40 },
      { id: "dakahlia", name: "الدقهلية", fee: 40 },
      { id: "damietta", name: "دمياط", fee: 40 },
      { id: "gharbia", name: "الغربية", fee: 40 },
      { id: "sharqia", name: "الشرقية", fee: 40 },
      { id: "monufia", name: "المنوفية", fee: 40 },
      { id: "qalyubia", name: "القليوبية", fee: 40 },
      { id: "kafr_elsheikh", name: "كفر الشيخ", fee: 45 },
      { id: "beheira", name: "البحيرة", fee: 45 },
      { id: "ismailia", name: "الإسماعيلية", fee: 45 },
      { id: "suez", name: "السويس", fee: 45 },
      { id: "port_said", name: "بورسعيد", fee: 45 },
      { id: "fayoum", name: "الفيوم", fee: 50 },
      { id: "beni_suef", name: "بني سويف", fee: 50 },
      { id: "minya", name: "المنيا", fee: 55 },
      { id: "assiut", name: "أسيوط", fee: 55 },
      { id: "sohag", name: "سوهاج", fee: 60 },
      { id: "qena", name: "قنا", fee: 60 },
      { id: "luxor", name: "الأقصر", fee: 65 },
      { id: "aswan", name: "أسوان", fee: 65 },
      { id: "red_sea", name: "البحر الأحمر", fee: 70 },
      { id: "matrouh", name: "مطروح", fee: 70 },
      { id: "new_valley", name: "الوادي الجديد", fee: 75 },
      { id: "north_sinai", name: "شمال سيناء", fee: 75 },
      { id: "south_sinai", name: "جنوب سيناء", fee: 75 }
    ]
  },

  // Social Links
  socialLinks: {
    facebook: "https://facebook.com",
    instagram: "https://instagram.com",
    tiktok: "https://tiktok.com",
    telegram: "https://t.me"
  },

  // Trust Badges
  features: [
    {
      id: "genuine",
      title: "كتب أصلية ومميزة",
      desc: "طبعات فاخرة ومنتقاة بعناية من كبرى دور النشر العربية والعالمية",
      icon: "BookCheck"
    },
    {
      id: "pricing",
      title: "أفضل الأسعار وعروض مستمرة",
      desc: "خصومات حقيقية وباقات توفيرية تناسب جميع القراء والطلاب",
      icon: "BadgePercent"
    },
    {
      id: "fast_order",
      title: "طلب فوري وتأكيد سريع",
      desc: "تأكيد الطلب بضغطة واحدة عبر واتساب والدفع السلس عبر إنستاباي",
      icon: "Zap"
    },
    {
      id: "support",
      title: "خدمة عملاء ومساعدة 24/7",
      desc: "فريق متخصص لمساعدتك في ترشيح واختيار الكتب ومتابعة الشحنة",
      icon: "Headphones"
    }
  ]
};
