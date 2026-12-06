/**
 * 10 Canonical Main Categories Seed Data
 * Single Source of Truth: backend/docs/DATABASE_DESIGN.md (Section 4)
 * Harmonized from reham_store/src/data/categoriesData.js & admin panel ريهام/src/data/initialData.js
 */

export const CANONICAL_CATEGORIES = [
  {
    code: 'pens_writing',
    slug: 'pens-writing',
    aliases: [],
    name: 'أقلام وأدوات الكتابة',
    shortName: 'الأقلام والكتابة',
    nameEn: 'Pens & Writing Tools',
    description:
      'تشكيلة واسعة من أقلام الجاف، الرصاص، أقلام الجيل، والماركر وأقلام التحديد الملونة لأدق كتابة.',
    image:
      'https://images.unsplash.com/photo-1585336261026-77884d436a5a?auto=format&fit=crop&w=600&q=80',
    icon: 'PenLine',
    badge: 'مستلزمات يومية',
    uiTheme: {
      color: 'from-purple-600 to-indigo-600',
      bgColor: 'bg-purple-50',
      textColor: 'text-[#2d126b]',
      borderColor: 'border-purple-200'
    },
    subcategories: [
      'أقلام جاف',
      'أقلام حبر وجيل',
      'أقلام رصاص وسنون',
      'أقلام تحديد وماركر',
      'أقلام سبورة وفلوماستر'
    ],
    group: 'school_office',
    featured: true,
    isServiceCategory: false,
    displayOrder: 1,
    isActive: true
  },
  {
    code: 'notebooks_paper',
    slug: 'notebooks-paper',
    aliases: [],
    name: 'كشاكيل وكراسات وأوراق',
    shortName: 'الكشاكيل والأوراق',
    nameEn: 'Notebooks & Paper',
    description:
      'كشاكيل مسطرة وسلك، نوت بوك، ورق طباعة وتصوير A4، وورق ملون ومقوى لمختلف الاستخدامات.',
    image:
      'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80',
    icon: 'FileText',
    badge: 'ورق عالي الجودة',
    uiTheme: {
      color: 'from-pink-500 to-rose-600',
      bgColor: 'bg-pink-50',
      textColor: 'text-[#e4007f]',
      borderColor: 'border-pink-200'
    },
    subcategories: [
      'كشاكيل سلك',
      'كشاكيل وكراسات',
      'نوت بوك ومذكرات',
      'ورق طباعة A4',
      'ورق ملون ومقوى',
      'أوراق ملاحظات لاصقة'
    ],
    group: 'art_paper',
    featured: true,
    isServiceCategory: false,
    displayOrder: 2,
    isActive: true
  },
  {
    code: 'school_supplies',
    slug: 'school-supplies',
    aliases: [],
    name: 'أدوات ومستلزمات مدرسية',
    shortName: 'أدوات مدرسية',
    nameEn: 'School Supplies',
    description:
      'كل ما يحتاجه الطلاب: مماحي، برايات، مساطر، أطقم هندسية، ولوازم مدرسية معتمدة ومتينة.',
    image:
      'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=600&q=80',
    icon: 'Ruler',
    badge: 'Back To School',
    uiTheme: {
      color: 'from-blue-600 to-indigo-700',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-700',
      borderColor: 'border-blue-200'
    },
    subcategories: [
      'مماحي وأستيكات',
      'برايات وأدوات سن',
      'مساطر وأطقم هندسية',
      'لانش بوكس وزجاجات مياه',
      'آلات حاسبة علمية',
      'مستلزمات مدرسية أساسية'
    ],
    group: 'school_office',
    featured: true,
    isServiceCategory: false,
    displayOrder: 3,
    isActive: true
  },
  {
    code: 'bags_cases',
    slug: 'bags-cases',
    aliases: [],
    name: 'شنط ومقالم مدرسية',
    shortName: 'الشنط والمقالم',
    nameEn: 'Bags & Pencil Cases',
    description:
      'حقائب ظهر مدرسية مريحة وخفيفة الوزن، ومقالم وحوافظ لحفظ وتنظيم كافة الأدوات المكتبية.',
    image:
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&q=80',
    icon: 'Backpack',
    badge: 'موديلات عصرية',
    uiTheme: {
      color: 'from-rose-500 to-purple-600',
      bgColor: 'bg-rose-50',
      textColor: 'text-rose-600',
      borderColor: 'border-rose-200'
    },
    subcategories: [
      'شنط مدرسية وحقائب ظهر',
      'شنط ترولي بعجل',
      'مقالم وحوافظ أقلام',
      'لانش باج وحوافظ طعام'
    ],
    group: 'school_office',
    featured: true,
    isServiceCategory: false,
    displayOrder: 4,
    isActive: true
  },
  {
    code: 'art_coloring',
    slug: 'art-coloring',
    aliases: ['art_supplies', 'art-supplies'],
    name: 'أدوات الفنون والتلوين',
    shortName: 'الفنون والتلوين',
    nameEn: 'Art & Coloring Supplies',
    description:
      'خامات رسم وتلوين للمبتدئين والمحترفين: ألوان خشبية، مائية، شمعية، فرش، واسكتشات كانسون.',
    image:
      'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=600&q=80',
    icon: 'Palette',
    badge: 'للمبدعين والرسامين',
    uiTheme: {
      color: 'from-fuchsia-600 to-purple-600',
      bgColor: 'bg-fuchsia-50',
      textColor: 'text-fuchsia-700',
      borderColor: 'border-fuchsia-200'
    },
    subcategories: [
      'ألوان خشبية وفلوماستر',
      'ألوان شمع وزيت',
      'ألوان مائية وجواش',
      'فرش رسم وباليتات',
      'كراسات وخامات رسم'
    ],
    group: 'art_paper',
    featured: true,
    isServiceCategory: false,
    displayOrder: 5,
    isActive: true
  },
  {
    code: 'office_supplies',
    slug: 'office-supplies',
    aliases: [],
    name: 'أدوات ومستلزمات مكتبية',
    shortName: 'الأدوات المكتبية',
    nameEn: 'Office Supplies',
    description:
      'لوازم تنظيم المكاتب والمستندات: دوسيهات، ملفات، دباسات، خرامات، سولوتيب، ومظاريف مراسلات.',
    image:
      'https://images.unsplash.com/photo-1497032628192-86f99bcd76bc?auto=format&fit=crop&w=600&q=80',
    icon: 'Briefcase',
    badge: 'للشركات والمكاتب',
    uiTheme: {
      color: 'from-indigo-600 to-slate-700',
      bgColor: 'bg-indigo-50',
      textColor: 'text-indigo-800',
      borderColor: 'border-indigo-200'
    },
    subcategories: [
      'ملفات وحوافظ أوراق',
      'أظرف ومظاريف',
      'دباسات ودبابيس ومخارم',
      'لواصق وسولوتيب وغراء',
      'أدوات تنظيم المكتب'
    ],
    group: 'school_office',
    featured: true,
    isServiceCategory: false,
    displayOrder: 6,
    isActive: true
  },
  {
    code: 'printing_services',
    slug: 'printing-services',
    aliases: [],
    name: 'خدمات الطباعة والتصوير',
    shortName: 'الطباعة والتصوير',
    nameEn: 'Printing & Photocopying',
    description:
      'خدمات طباعة مستندات وأبحاث، تصوير أوراق ومذكرات ليزر أسود وألوان، مع التجليد والتغليف الحراري.',
    image:
      'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80',
    icon: 'Printer',
    badge: 'تنفيذ فوري ودقيق',
    uiTheme: {
      color: 'from-emerald-600 to-teal-700',
      bgColor: 'bg-emerald-50',
      textColor: 'text-emerald-700',
      borderColor: 'border-emerald-200'
    },
    subcategories: [
      'طباعة مستندات وأبحاث',
      'تصوير أوراق ومذكرات',
      'طباعة أبيض وأسود',
      'طباعة ألوان فاخرة',
      'تجليد وتغليف وسلك'
    ],
    group: 'services_books',
    featured: true,
    isServiceCategory: true,
    displayOrder: 7,
    isActive: true
  },
  {
    code: 'party_supplies',
    slug: 'party-supplies',
    aliases: [],
    name: 'مستلزمات أعياد الميلاد والحفلات',
    shortName: 'الحفلات والمناسبات',
    nameEn: 'Birthday & Party Supplies',
    description:
      'كل ما تحتاجه لإسعاد أحبابك: بالونات هيليوم، زينة أعياد ميلاد، إكسسوارات حفلات، وورق لف هدايا فاخر.',
    image:
      'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=600&q=80',
    icon: 'PartyPopper',
    badge: 'احتفالات وأعياد',
    uiTheme: {
      color: 'from-pink-500 to-amber-500',
      bgColor: 'bg-rose-50',
      textColor: 'text-[#e4007f]',
      borderColor: 'border-rose-200'
    },
    subcategories: [
      'زينة أعياد ميلاد',
      'بالونات وهيليوم',
      'إكسسوارات وطراطير',
      'ديكورات احتفالات',
      'أكياس وورق لف هدايا'
    ],
    group: 'seasonal_parties',
    featured: true,
    isServiceCategory: false,
    displayOrder: 8,
    isActive: true
  },
  {
    code: 'ramadan_seasonal',
    slug: 'ramadan-seasonal',
    aliases: ['ramadan_decorations', 'ramadan-decorations'],
    name: 'زينة وفوانيس رمضان والمواسم',
    shortName: 'رمضان والمواسم',
    nameEn: 'Ramadan & Seasonal Decorations',
    description:
      'أجواء رمضانية واحتفالية ساحرة: فوانيس رمضان معدن وخشب، فروع إضاءة ليد، ومجسمات وديكورات مواسم.',
    image:
      'https://images.unsplash.com/photo-1590076215667-875d4ef2d7ee?auto=format&fit=crop&w=600&q=80',
    icon: 'Moon',
    badge: 'موسم رمضان مبارك',
    uiTheme: {
      color: 'from-purple-600 to-amber-500',
      bgColor: 'bg-amber-50',
      textColor: 'text-purple-800',
      borderColor: 'border-amber-200'
    },
    subcategories: [
      'زينة وفروع رمضان',
      'فوانيس ومجسمات رمضانية',
      'مستلزمات مواسم واحتفالات',
      'ديكورات مناسبات وأعياد'
    ],
    group: 'seasonal_parties',
    featured: true,
    isServiceCategory: false,
    displayOrder: 9,
    isActive: true
  },
  {
    code: 'books_educational',
    slug: 'books-educational',
    aliases: [],
    name: 'الكتب والمناهج التعليمية',
    shortName: 'الكتب والتعليم',
    nameEn: 'Books & Educational Materials',
    description:
      'مراجع ومذكرات دراسية لجميع المراحل، كتب تعليمية وقصص تأسيس للأطفال، وروايات منتقاة بعناية.',
    image:
      'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=600&q=80',
    icon: 'BookOpen',
    badge: 'طبعات معتمدة',
    uiTheme: {
      color: 'from-indigo-700 to-[#2d126b]',
      bgColor: 'bg-purple-50',
      textColor: 'text-[#2d126b]',
      borderColor: 'border-purple-200'
    },
    // Approved book genres structured as subcategories of Books & Educational Materials
    subcategories: [
      'البرمجة',
      'التنمية البشرية',
      'الروايات',
      'الأدب',
      'الكتب الدينية',
      'اللغات',
      'كتب الأطفال',
      'المناهج الدراسية والكتب الخارجية'
    ],
    group: 'services_books',
    featured: true,
    isServiceCategory: false,
    displayOrder: 10,
    isActive: true
  }
];
