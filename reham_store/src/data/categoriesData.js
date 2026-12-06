/**
 * Reham Stationery & Bookstore Categories Data
 * 10 Comprehensive Categories spanning stationery, school/office supplies,
 * printing services, party/Ramadan celebrations, and books.
 */

export const CATEGORIES = [
  {
    id: "pens_writing",
    name: "أقلام وأدوات الكتابة",
    shortName: "الأقلام والكتابة",
    nameEn: "Pens & Writing Tools",
    slug: "pens-writing",
    icon: "PenLine",
    badge: "مستلزمات يومية",
    color: "from-purple-600 to-indigo-600",
    bgColor: "bg-purple-50",
    textColor: "text-[#2d126b]",
    borderColor: "border-purple-200",
    description: "تشكيلة واسعة من أقلام الجاف، الرصاص، أقلام الجيل، والماركر وأقلام التحديد الملونة لأدق كتابة.",
    subcategories: [
      "أقلام جاف",
      "أقلام رصاص وسنون",
      "أقلام تحديد وماركر",
      "أقلام جيل وحبر"
    ],
    count: 48,
    featured: true,
    group: "school_office"
  },
  {
    id: "notebooks_paper",
    name: "كشاكيل وكراسات وأوراق",
    shortName: "الكشاكيل والأوراق",
    nameEn: "Notebooks & Paper",
    slug: "notebooks-paper",
    icon: "FileText",
    badge: "ورق عالي الجودة",
    color: "from-pink-500 to-rose-600",
    bgColor: "bg-pink-50",
    textColor: "text-[#e4007f]",
    borderColor: "border-pink-200",
    description: "كشاكيل مسطرة وسلك، نوت بوك، ورق طباعة وتصوير A4، وورق ملون ومقوى لمختلف الاستخدامات.",
    subcategories: [
      "كشاكيل وكراسات",
      "نوت بوك ومذكرات",
      "ورق طباعة A4",
      "ورق ملون ومقوى",
      "منتجات ورقية متنوعة"
    ],
    count: 65,
    featured: true,
    group: "art_paper"
  },
  {
    id: "school_supplies",
    name: "أدوات ومستلزمات مدرسية",
    shortName: "أدوات مدرسية",
    nameEn: "School Supplies",
    slug: "school-supplies",
    icon: "Ruler",
    badge: "Back To School",
    color: "from-blue-600 to-indigo-700",
    bgColor: "bg-blue-50",
    textColor: "text-blue-700",
    borderColor: "border-blue-200",
    description: "كل ما يحتاجه الطلاب: مماحي، برايات، مساطر، أطقم هندسية، ولوازم مدرسية معتمدة ومتينة.",
    subcategories: [
      "مماحي وأستيكات",
      "برايات وأدوات سن",
      "مساطر وأدوات قياس",
      "أطقم هندسية ومثلثات",
      "مستلزمات مدرسية أساسية"
    ],
    count: 52,
    featured: true,
    group: "school_office"
  },
  {
    id: "bags_cases",
    name: "شنط ومقالم مدرسية",
    shortName: "الشنط والمقالم",
    nameEn: "Bags & Pencil Cases",
    slug: "bags-cases",
    icon: "Backpack",
    badge: "موديلات عصرية",
    color: "from-rose-500 to-purple-600",
    bgColor: "bg-rose-50",
    textColor: "text-rose-600",
    borderColor: "border-rose-200",
    description: "حقائب ظهر مدرسية مريحة وخفيفة الوزن، ومقالم وحوافظ لحفظ وتنظيم كافة الأدوات المكتبية.",
    subcategories: [
      "شنط مدرسية وحقائب ظهر",
      "مقالم وحوافظ أقلام",
      "لانش باج وحوافظ طعام",
      "حوافظ وشنط أدوات"
    ],
    count: 38,
    featured: true,
    group: "school_office"
  },
  {
    id: "art_coloring",
    name: "أدوات الفنون والتلوين",
    shortName: "الفنون والتلوين",
    nameEn: "Art & Coloring Supplies",
    slug: "art-coloring",
    icon: "Palette",
    badge: "للمبدعين والرسامين",
    color: "from-fuchsia-600 to-purple-600",
    bgColor: "bg-fuchsia-50",
    textColor: "text-fuchsia-700",
    borderColor: "border-fuchsia-200",
    description: "خامات رسم وتلوين للمبتدئين والمحترفين: ألوان خشبية، مائية، شمعية، فرش، واسكتشات كانسون.",
    subcategories: [
      "ألوان خشبية وفلوماستر",
      "ألوان شمع وزيت",
      "ألوان مائية وجواش",
      "فرش رسم وباليتات",
      "كراسات وخامات رسم"
    ],
    count: 42,
    featured: true,
    group: "art_paper"
  },
  {
    id: "office_supplies",
    name: "أدوات ومستلزمات مكتبية",
    shortName: "الأدوات المكتبية",
    nameEn: "Office Supplies",
    slug: "office-supplies",
    icon: "Briefcase",
    badge: "للشركات والمكاتب",
    color: "from-indigo-600 to-slate-700",
    bgColor: "bg-indigo-50",
    textColor: "text-indigo-800",
    borderColor: "border-indigo-200",
    description: "لوازم تنظيم المكاتب والمستندات: دوسيهات، ملفات، دباسات، خرامات، سولوتيب، ومظاريف مراسلات.",
    subcategories: [
      "ملفات وحوافظ أوراق",
      "أظرف ومظاريف",
      "دباسات ودبابيس ومخارم",
      "لواصق وسولوتيب وغراء",
      "أدوات تنظيم المكتب"
    ],
    count: 55,
    featured: true,
    group: "school_office"
  },
  {
    id: "printing_services",
    name: "خدمات الطباعة والتصوير",
    shortName: "الطباعة والتصوير",
    nameEn: "Printing & Photocopying",
    slug: "printing-services",
    icon: "Printer",
    badge: "تنفيذ فوري ودقيق",
    color: "from-emerald-600 to-teal-700",
    bgColor: "bg-emerald-50",
    textColor: "text-emerald-700",
    borderColor: "border-emerald-200",
    description: "خدمات طباعة مستندات وأبحاث، تصوير أوراق ومذكرات ليزر أسود وألوان، مع التجليد والتغليف الحراري.",
    subcategories: [
      "طباعة مستندات وأبحاث",
      "تصوير أوراق ومذكرات",
      "طباعة أبيض وأسود",
      "طباعة ألوان فاخرة",
      "تجليد وتغليف وسلك"
    ],
    count: "خدمة فورية",
    featured: true,
    group: "services_books"
  },
  {
    id: "party_supplies",
    name: "مستلزمات أعياد الميلاد والحفلات",
    shortName: "الحفلات والمناسبات",
    nameEn: "Birthday & Party Supplies",
    slug: "party-supplies",
    icon: "PartyPopper",
    badge: "احتفالات وأعياد",
    color: "from-pink-500 to-amber-500",
    bgColor: "bg-rose-50",
    textColor: "text-[#e4007f]",
    borderColor: "border-rose-200",
    description: "كل ما تحتاجه لإسعاد أحبابك: بالونات هيليوم، زينة أعياد ميلاد، إكسسوارات حفلات، وورق لف هدايا فاخر.",
    subcategories: [
      "زينة أعياد ميلاد",
      "بالونات وهيليوم",
      "إكسسوارات وطراطير",
      "ديكورات احتفالات",
      "أكياس وورق لف هدايا"
    ],
    count: 36,
    featured: true,
    group: "seasonal_parties"
  },
  {
    id: "ramadan_seasonal",
    name: "زينة وفوانيس رمضان والمواسم",
    shortName: "رمضان والمواسم",
    nameEn: "Ramadan & Seasonal Decorations",
    slug: "ramadan-seasonal",
    icon: "Moon",
    badge: "موسم رمضان مبارك",
    color: "from-purple-600 to-amber-500",
    bgColor: "bg-amber-50",
    textColor: "text-purple-800",
    borderColor: "border-amber-200",
    description: "أجواء رمضانية واحتفالية ساحرة: فوانيس رمضان معدن وخشب، فروع إضاءة ليد، ومجسمات وديكورات مواسم.",
    subcategories: [
      "زينة وفروع رمضان",
      "فوانيس ومجسمات رمضانية",
      "مستلزمات مواسم واحتفالات",
      "ديكورات مناسبات وأعياد"
    ],
    count: 44,
    featured: true,
    group: "seasonal_parties"
  },
  {
    id: "books_educational",
    name: "الكتب والمناهج التعليمية",
    shortName: "الكتب والتعليم",
    nameEn: "Books & Educational Materials",
    slug: "books-educational",
    icon: "BookOpen",
    badge: "طبعات معتمدة",
    color: "from-indigo-700 to-[#2d126b]",
    bgColor: "bg-purple-50",
    textColor: "text-[#2d126b]",
    borderColor: "border-purple-200",
    description: "مراجع ومذكرات دراسية لجميع المراحل، كتب تعليمية وقصص تأسيس للأطفال، وروايات منتقاة بعناية.",
    subcategories: [
      "كتب ومناهج مدرسية",
      "كتب وقصص تعليمية",
      "مذكرات ومراجع الثانوية",
      "روايات وتنمية بشرية"
    ],
    count: 24,
    featured: true,
    group: "services_books"
  }
];

export const CATEGORY_GROUPS = [
  { id: "all", name: "جميع الأقسام (10)" },
  { id: "school_office", name: "المدرسة والمكتب" },
  { id: "art_paper", name: "الأوراق والفنون" },
  { id: "services_books", name: "الطباعة والكتب" },
  { id: "seasonal_parties", name: "الحفلات والمواسم" }
];
