/**
 * Initial Data for Reham Stationery & School Supplies Admin Panel
 */

export const INITIAL_CATEGORIES = [
  {
    id: "pens_writing",
    name: "أقلام وأدوات الكتابة",
    nameEn: "Pens & Writing Tools",
    slug: "pens-writing",
    icon: "PenTool",
    image: "https://images.unsplash.com/photo-1585336261026-77884d436a5a?auto=format&fit=crop&w=600&q=80",
    description: "أقلام جاف وحبر وجل وأقلام رصاص وسنون وماركر وأقلام هايلايت من كبرى الماركات.",
    subcategories: [
      "أقلام جاف",
      "أقلام حبر وجيل",
      "أقلام رصاص وسنون",
      "أقلام هايلايتر وتحديد",
      "أقلام سبورة وفلوماستر"
    ]
  },
  {
    id: "notebooks_paper",
    name: "دفاتر وكشاكيل وورق",
    nameEn: "Notebooks & Paper",
    slug: "notebooks-paper",
    icon: "BookOpen",
    image: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80",
    description: "كشاكيل مسطرة ومربعات وسلك وفاخرة، ورق طباعة A4، ونوت بوك ومذكرات.",
    subcategories: [
      "كشاكيل سلك",
      "كشاكيل عادية 60 و 80 ورقة",
      "ورق طباعة A4 فاخر",
      "نوت بوك وأجندات",
      "أوراق ملاحظات لاصقة (Sticky Notes)"
    ]
  },
  {
    id: "school_supplies",
    name: "أدوات ومستلزمات مدرسية",
    nameEn: "School Supplies",
    slug: "school-supplies",
    icon: "GraduationCap",
    image: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=600&q=80",
    description: "مساطر وبرايات ومحايات وأطقم هندسة ولانش بوكس وزمزميات مياه مدرسية صحية.",
    subcategories: [
      "مساطر وأطقم هندسية",
      "محايات وبرايات",
      "لانش بوكس وزجاجات مياه",
      "جلاد كتب ولاصق مدرسي",
      "آلات حاسبة علمية"
    ]
  },
  {
    id: "bags_cases",
    name: "حقائب ومقالم مدرسية",
    nameEn: "Bags & Pencil Cases",
    slug: "bags-cases",
    icon: "Briefcase",
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&q=80",
    description: "شنط ظهر مدرسية متينة ومقالم جيب وسوستة بأشكال عصرية تناسب كل الأعمار.",
    subcategories: [
      "شنط ظهر مدرسية",
      "شنط ترولي بعجل",
      "مقالم قماش وسيليكون",
      "حقائب لانش باج عازلة"
    ]
  },
  {
    id: "art_supplies",
    name: "ألوان وأدوات الرسم والفنون",
    nameEn: "Art & Coloring Supplies",
    slug: "art-supplies",
    icon: "Palette",
    image: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=600&q=80",
    description: "ألوان خشب ومائية وزيتية وشمعية، كراسات رسم كانسون، وفرش وستاندات رسم.",
    subcategories: [
      "ألوان خشبية وفلوماستر",
      "ألوان مائية وأكريليك",
      "اسكتشات رسم كانسون وفبريانو",
      "فرش رسم وبالتات",
      "صلصال وأدوات تشكيل"
    ]
  },
  {
    id: "office_supplies",
    name: "أدوات ومستلزمات مكتبية",
    nameEn: "Office Supplies",
    slug: "office-supplies",
    icon: "Layers",
    image: "https://images.unsplash.com/photo-1497032628192-86f99bcd76bc?auto=format&fit=crop&w=600&q=80",
    description: "دباسات وخرامات ودبابيس وملفات وحوافظ أوراق ومقصات وتيب لاصق للأعمال والشركات.",
    subcategories: [
      "دباسات وخرامات",
      "ملفات وفايلات أرشفة",
      "أشرطة لاصقة وتيب ومسدسات شمع",
      "دبابيس ومشابك ورق",
      "منظمات مكاتب وحوامل أقلام"
    ]
  },
  {
    id: "printing_services",
    name: "خدمات الطباعة والتصوير",
    nameEn: "Printing & Photocopying",
    slug: "printing-services",
    icon: "Printer",
    image: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80",
    description: "طباعة مستندات أبيض وأسود وألوان وتغليف حراري وتجليد سلك وبلاستيك للمذكرات.",
    subcategories: [
      "طباعة مذكرات وأوراق A4 أبيض وأسود",
      "طباعة ألوان ليزر فاخرة",
      "تجليد سلك وبلاستيك وكبس حراري",
      "طباعة لوحات وبوسترات وبانرات"
    ]
  },
  {
    id: "party_supplies",
    name: "مستلزمات أعياد الميلاد والحفلات",
    nameEn: "Birthday & Party Supplies",
    slug: "party-supplies",
    icon: "Sparkles",
    image: "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=600&q=80",
    description: "بلالين هيليوم وقوس بلالين وشموع تورتة وزينة حفلات وأكياس هدايا مميزة.",
    subcategories: [
      "بالونات هيليوم وبالونات أرقام",
      "زينة حائط وأشرطة ملونة",
      "أطباق وأكواب حفلات وشوك ملونة",
      "أكياس وشنط هدايا وتغليف فاخر",
      "شموع أعياد ميلاد وطرابيش"
    ]
  },
  {
    id: "ramadan_decorations",
    name: "ديكورات وزينة رمضان والمواسم",
    nameEn: "Ramadan & Seasonal Decorations",
    slug: "ramadan-decorations",
    icon: "Moon",
    image: "https://images.unsplash.com/photo-1590076215667-875d4ef2d7ee?auto=format&fit=crop&w=600&q=80",
    description: "فوانيس رمضان خشب ومعدن وفروع نور وزينة خيامية ومفارش وأشكال رمضانية أصيلة.",
    subcategories: [
      "فوانيس رمضان إضاءة وصوت",
      "فروع نور وليدات مضيئة",
      "أقمشة ومفارش خيامية",
      "تابلوهات وديكورات رمضانية",
      "أكياس وتوزيعات وهدايا العيد"
    ]
  },
  {
    id: "books_educational",
    name: "كتب ومطبوعات تعليمية",
    nameEn: "Books & Educational Materials",
    slug: "books-educational",
    icon: "Library",
    image: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=600&q=80",
    description: "كتب خارجية للسنوات الدراسية وقصص أطفال وكتب تلوين وتأسيس وموسوعات ثقافية.",
    subcategories: [
      "كتب خارجية دراسية (المعاصر، الامتحان)",
      "قصص أطفال وسلاسل تعليمية",
      "كتب تلوين وأنشطة ذكاء",
      "كتب تأسيس القراءة والحساب واللغات"
    ]
  }
];

export const INITIAL_PRODUCTS = [
  {
    id: "prod-001",
    name: "طقم أقلام جاف شنايدر ألماني أصلي (10 أقلام أزرق)",
    description: "أقلام حبر جاف عالية الجودة بخط ناعم وانسيابي 1.0 ملم، مريحة لليد ومناسبة للطلاب والمكاتب.",
    images: [
      "https://images.unsplash.com/photo-1585336261026-77884d436a5a?auto=format&fit=crop&w=600&q=80"
    ],
    price: 95,
    discountPrice: 85,
    categoryId: "pens_writing",
    categoryName: "أقلام وأدوات الكتابة",
    subcategory: "أقلام جاف",
    stockQuantity: 42,
    sku: "RHM-PEN-001",
    status: "active"
  },
  {
    id: "prod-002",
    name: "مجموعة أقلام هايلايتر باستيل ستابيلو بوس (6 ألوان)",
    description: "ألوان الباستيل الهادئة التي لا تؤذي العين، تدوم طويلاً مع تقنية ضد الجفاف حتى 4 ساعات بدون غطاء.",
    images: [
      "https://images.unsplash.com/photo-1569683795645-b62e50fbf103?auto=format&fit=crop&w=600&q=80"
    ],
    price: 180,
    discountPrice: 160,
    categoryId: "pens_writing",
    categoryName: "أقلام وأدوات الكتابة",
    subcategory: "أقلام هايلايتر وتحديد",
    stockQuantity: 18,
    sku: "RHM-PEN-002",
    status: "active"
  },
  {
    id: "prod-003",
    name: "كشكول سلك مقسم فاخر 200 ورقة مسطر مقاس B5",
    description: "غلاف مقوى هارد كوفر مع فواصل ملونة، ورق أبيض ناصع 80 جرام لا يسرب الحبر للظهر.",
    images: [
      "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80"
    ],
    price: 110,
    discountPrice: 95,
    categoryId: "notebooks_paper",
    categoryName: "دفاتر وكشاكيل وورق",
    subcategory: "كشاكيل سلك",
    stockQuantity: 25,
    sku: "RHM-NOT-003",
    status: "active"
  },
  {
    id: "prod-004",
    name: "رزمة ورق تصوير وطباعة A4 مالتي أوفيس 80 جرام (500 ورقة)",
    description: "ورق طباعة ممتاز وماكينات التصوير والليزر والأوفست، بدون انحشار داخل الطابعات.",
    images: [
      "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=600&q=80"
    ],
    price: 260,
    discountPrice: 245,
    categoryId: "notebooks_paper",
    categoryName: "دفاتر وكشاكيل وورق",
    subcategory: "ورق طباعة A4 فاخر",
    stockQuantity: 4, // Low stock on purpose
    sku: "RHM-NOT-004",
    status: "active"
  },
  {
    id: "prod-005",
    name: "حقيبة ظهر مدرسية طبية مريحة خفيفة الوزن مقاومة للماء",
    description: "شنطة مدرسية متعددة الجيوب مع دعامات ظهر هوائية وحزام كتف مبطن مع منفذ شحن USB.",
    images: [
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&q=80"
    ],
    price: 490,
    discountPrice: 420,
    categoryId: "bags_cases",
    categoryName: "حقائب ومقالم مدرسية",
    subcategory: "شنط ظهر مدرسية",
    stockQuantity: 3, // Low stock on purpose
    sku: "RHM-BAG-005",
    status: "active"
  },
  {
    id: "prod-006",
    name: "مقلمة مكتب ومدرسة سيليكون ثلاثية الأبعاد قابلة للتوسيع",
    description: "تصميم مبتكر بضغط لأسفل لتتحول إلى حامل أقلام مكتبي، متينة وسهلة التنظيف.",
    images: [
      "https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?auto=format&fit=crop&w=600&q=80"
    ],
    price: 75,
    discountPrice: null,
    categoryId: "bags_cases",
    categoryName: "حقائب ومقالم مدرسية",
    subcategory: "مقالم قماش وسيليكون",
    stockQuantity: 34,
    sku: "RHM-BAG-006",
    status: "active"
  },
  {
    id: "prod-007",
    name: "علبة ألوان خشبية فابر كاستل أصلية 24 لون مع براية مدمجة",
    description: "ألوان خشب كلاسيكية بأصباغ غنية وسنون مقاومة للكسر مع تقنية SV Bonding، آمنة للأطفال.",
    images: [
      "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=600&q=80"
    ],
    price: 155,
    discountPrice: 135,
    categoryId: "art_supplies",
    categoryName: "ألوان وأدوات الرسم والفنون",
    subcategory: "ألوان خشبية وفلوماستر",
    stockQuantity: 15,
    sku: "RHM-ART-007",
    status: "active"
  },
  {
    id: "prod-008",
    name: "اسكتش رسم كانسون Canson إيطالي 20 ورقة 200 جرام مقاس A3",
    description: "ورق رسم احترافي مخصص للألوان المائية والأكريليك ورسم الفحم والرصاص.",
    images: [
      "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=600&q=80"
    ],
    price: 125,
    discountPrice: 110,
    categoryId: "art_supplies",
    categoryName: "ألوان وأدوات الرسم والفنون",
    subcategory: "اسكتشات رسم كانسون وفبريانو",
    stockQuantity: 2, // Low stock on purpose
    sku: "RHM-ART-008",
    status: "active"
  },
  {
    id: "prod-009",
    name: "دباسة كانجارو هندية معدنية ثقيلة سعة 30 ورقة مع علبة دبابيس",
    description: "دباسة متينة وعملية ومقاومة للصدأ، تناسب ضغط الاستخدام في المكاتب والشركات والمدارس.",
    images: [
      "https://images.unsplash.com/photo-1586075010923-2dd4570fb338?auto=format&fit=crop&w=600&q=80"
    ],
    price: 85,
    discountPrice: 75,
    categoryId: "office_supplies",
    categoryName: "أدوات ومستلزمات مكتبية",
    subcategory: "دباسات وخرامات",
    stockQuantity: 28,
    sku: "RHM-OFF-009",
    status: "active"
  },
  {
    id: "prod-010",
    name: "فانوس رمضان معدني مذهب مع إضاءة LED دافئة",
    description: "فانوس رمضاني بنقوش إسلامية وزجاج ملون راقي، يضفي أجواء روحانية دافئة على المنزل.",
    images: [
      "https://images.unsplash.com/photo-1590076215667-875d4ef2d7ee?auto=format&fit=crop&w=600&q=80"
    ],
    price: 220,
    discountPrice: 190,
    categoryId: "ramadan_decorations",
    categoryName: "ديكورات وزينة رمضان والمواسم",
    subcategory: "فوانيس رمضان إضاءة وصوت",
    stockQuantity: 12,
    sku: "RHM-RAM-010",
    status: "active"
  },
  {
    id: "prod-011",
    name: "طقم بالونات أعياد ميلاد فاخرة 50 قطعة مع شريط وقوس تزيين",
    description: "بالونات لاتكس عالية الكثافة بألوان متناسقة ذهبي وأبيض ورخامي تدوم لفترات طويلة.",
    images: [
      "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=600&q=80"
    ],
    price: 90,
    discountPrice: 80,
    categoryId: "party_supplies",
    categoryName: "مستلزمات أعياد الميلاد والحفلات",
    subcategory: "بالونات هيليوم وبالونات أرقام",
    stockQuantity: 20,
    sku: "RHM-PRT-011",
    status: "active"
  },
  {
    id: "prod-012",
    name: "كتاب المعاصر في الرياضيات للصف الثالث الإعدادي (شرح وتمارين)",
    description: "أحدث طبعة معتمدة من وزارة التربية والتعليم، تشمل بنك أسئلة ونماذج امتحانات وإجابات نموذجية.",
    images: [
      "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=600&q=80"
    ],
    price: 140,
    discountPrice: null,
    categoryId: "books_educational",
    categoryName: "كتب ومطبوعات تعليمية",
    subcategory: "كتب خارجية دراسية (المعاصر، الامتحان)",
    stockQuantity: 16,
    sku: "RHM-BOK-012",
    status: "active"
  }
];

export const INITIAL_ORDERS = [
  {
    id: "ORD-2026-1001",
    customerName: "محمد عبد الرحمن علي",
    phone: "01098765432",
    email: "mohamed.abdelrahman@gmail.com",
    address: "شارع التحرير، الدقي، عمارة 14 الدور الثالث",
    governorate: "الجيزة",
    orderDate: "2026-10-30T14:35:00",
    totalPrice: 425,
    paymentMethod: "InstaPay",
    status: "Pending",
    notes: "يرجى الاتصال قبل الوصول للتأكيد",
    items: [
      {
        productId: "prod-001",
        name: "طقم أقلام جاف شنايدر ألماني (10 أقلام)",
        price: 85,
        quantity: 2,
        image: "https://images.unsplash.com/photo-1585336261026-77884d436a5a?auto=format&fit=crop&w=150&q=80"
      },
      {
        productId: "prod-004",
        name: "رزمة ورق تصوير وطباعة A4 مالتي أوفيس",
        price: 245,
        quantity: 1,
        image: "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=150&q=80"
      }
    ]
  },
  {
    id: "ORD-2026-1002",
    customerName: "سارة محمود إبراهيم",
    phone: "01123456789",
    email: "sara.mahmoud@yahoo.com",
    address: "شارع عباس العقاد، مدينة نصر، بجوار بنك مصر",
    governorate: "القاهرة",
    orderDate: "2026-10-30T11:20:00",
    totalPrice: 580,
    paymentMethod: "InstaPay",
    status: "Confirmed",
    notes: "تم تحويل المبلغ عبر إنستاباي بنجاح",
    items: [
      {
        productId: "prod-005",
        name: "حقيبة ظهر مدرسية طبية خفيفة الوزن",
        price: 420,
        quantity: 1,
        image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=150&q=80"
      },
      {
        productId: "prod-002",
        name: "مجموعة أقلام هايلايتر باستيل ستابيلو (6 ألوان)",
        price: 160,
        quantity: 1,
        image: "https://images.unsplash.com/photo-1569683795645-b62e50fbf103?auto=format&fit=crop&w=150&q=80"
      }
    ]
  },
  {
    id: "ORD-2026-1003",
    customerName: "أحمد حسني كمال",
    phone: "01234567890",
    email: "ahmed.hosny@outlook.com",
    address: "منطقة سموحة، أمام نادي سموحة، برج الصفوة",
    governorate: "الإسكندرية",
    orderDate: "2026-10-29T18:45:00",
    totalPrice: 320,
    paymentMethod: "Cash on Delivery",
    status: "Confirmed",
    notes: "الدفع عند الاستلام كاش",
    items: [
      {
        productId: "prod-007",
        name: "علبة ألوان خشبية فابر كاستل 24 لون",
        price: 135,
        quantity: 1,
        image: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=150&q=80"
      },
      {
        productId: "prod-008",
        name: "اسكتش رسم كانسون إيطالي مقاس A3",
        price: 110,
        quantity: 1,
        image: "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=150&q=80"
      },
      {
        productId: "prod-006",
        name: "مقلمة مكتب ومدرسة سيليكون ثلاثية الأبعاد",
        price: 75,
        quantity: 1,
        image: "https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?auto=format&fit=crop&w=150&q=80"
      }
    ]
  },
  {
    id: "ORD-2026-1004",
    customerName: "هدير سامي يوسف",
    phone: "01555544433",
    email: "hadeer.samy@gmail.com",
    address: "شارع الجمهورية، المنصورة، برج الأطباء",
    governorate: "الدقهلية",
    orderDate: "2026-10-29T15:10:00",
    totalPrice: 270,
    paymentMethod: "InstaPay",
    status: "Pending",
    notes: "في انتظار إرسال سكرين شوت التحويل",
    items: [
      {
        productId: "prod-010",
        name: "فانوس رمضان معدني مذهب مع إضاءة LED",
        price: 190,
        quantity: 1,
        image: "https://images.unsplash.com/photo-1590076215667-875d4ef2d7ee?auto=format&fit=crop&w=150&q=80"
      },
      {
        productId: "prod-011",
        name: "طقم بالونات أعياد ميلاد فاخرة 50 قطعة",
        price: 80,
        quantity: 1,
        image: "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=150&q=80"
      }
    ]
  },
  {
    id: "ORD-2026-1005",
    customerName: "محمود طارق الشناوي",
    phone: "01001122334",
    email: "m.tarek@company.com",
    address: "المنطقة الصناعية، التجمع الخامس، مبنى الأندلس",
    governorate: "القاهرة",
    orderDate: "2026-10-28T16:00:00",
    totalPrice: 565,
    paymentMethod: "InstaPay",
    status: "Confirmed",
    notes: "طلب مستلزمات مكتبية للمقر الإداري",
    items: [
      {
        productId: "prod-009",
        name: "دباسة كانجارو هندية معدنية ثقيلة",
        price: 75,
        quantity: 2,
        image: "https://images.unsplash.com/photo-1586075010923-2dd4570fb338?auto=format&fit=crop&w=150&q=80"
      },
      {
        productId: "prod-004",
        name: "رزمة ورق تصوير وطباعة A4 مالتي أوفيس",
        price: 245,
        quantity: 1,
        image: "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=150&q=80"
      },
      {
        productId: "prod-001",
        name: "طقم أقلام جاف شنايدر ألماني (10 أقلام)",
        price: 85,
        quantity: 2,
        image: "https://images.unsplash.com/photo-1585336261026-77884d436a5a?auto=format&fit=crop&w=150&q=80"
      }
    ]
  }
];
