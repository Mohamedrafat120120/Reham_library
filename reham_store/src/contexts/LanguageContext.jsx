import React, { createContext, useContext, useState, useEffect } from 'react';

const LANGUAGE_STORAGE_KEY = 'reham_store_lang_v1';

export const translations = {
  ar: {
    // General & Brand
    storeName: 'مكتبة ريهام',
    storeEnglishName: 'Reham Stationery',
    langToggle: 'English',
    dir: 'rtl',

    // Nav & Common
    home: 'الرئيسية',
    products: 'المنتجات',
    categories: 'الأقسام',
    about: 'من نحن',
    contact: 'تواصل معنا',
    cart: 'السلة',
    wishlist: 'المفضلة',
    myOrders: 'طلباتي',
    profile: 'الملف الشخصي',
    login: 'تسجيل الدخول',
    register: 'إنشاء حساب جديد',
    logout: 'تسجيل الخروج',
    backToStore: 'العودة للمتجر',

    // Auth Common
    welcomeBack: 'مرحباً بك مجدداً!',
    welcomeBackSub: 'سجّل دخولك لمتابعة التسوق ومتابعة طلباتك وسلتك',
    createAccount: 'إنشاء حساب جديد',
    createAccountSub: 'انضم إلينا واستمتع بتجربة تسوق استثنائية وعروض حصرية',
    forgotPassword: 'نسيت كلمة المرور؟',
    forgotPasswordSub: 'لا تقلق، أدخل بريدك أو هاتفك وسنساعدك في استعادة حسابك',
    rememberMe: 'تذكرني على هذا الجهاز',
    dontHaveAccount: 'ليس لديك حساب؟',
    alreadyHaveAccount: 'لديك حساب بالفعل؟',
    or: 'أو',

    // Form Fields
    fullName: 'الاسم بالكامل',
    fullNamePlaceholder: 'مثال: أحمد محمد علي',
    email: 'البريد الإلكتروني',
    emailPlaceholder: 'name@example.com',
    phone: 'رقم الهاتف',
    phonePlaceholder: '01012345678',
    emailOrPhone: 'البريد الإلكتروني أو رقم الهاتف',
    emailOrPhonePlaceholder: 'name@example.com أو 01012345678',
    password: 'كلمة المرور',
    passwordPlaceholder: '••••••••',
    confirmPassword: 'تأكيد كلمة المرور',
    confirmPasswordPlaceholder: '••••••••',
    newPassword: 'كلمة المرور الجديدة',
    newPasswordPlaceholder: '••••••••',
    agreeTerms: 'أوافق على الشروط والأحكام وسياسة الخصوصية',

    // Password strength
    weak: 'ضعيفة',
    medium: 'متوسطة',
    strong: 'قوية',
    passwordHint: 'يجب أن تحتوي على 6 أحرف على الأقل وتجمع بين الحروف والأرقام',

    // Buttons & Actions
    signInBtn: 'تسجيل الدخول',
    signingIn: 'جاري تسجيل الدخول...',
    signUpBtn: 'إنشاء الحساب',
    signingUp: 'جاري إنشاء الحساب...',
    sendResetCode: 'إرسال رمز الاستعادة',
    sendingCode: 'جاري الإرسال...',
    resetPasswordBtn: 'تغيير كلمة المرور',
    resettingPassword: 'جاري التحديث...',
    resendCode: 'إعادة إرسال الرمز',
    resendIn: 'إعادة الإرسال بعد',
    seconds: 'ثانية',
    demoLogin: '⚡ تجربة سريعة بحساب تجريبي (Demo)',

    // OTP / Verification
    verificationCode: 'رمز التحقق (OTP)',
    enterOtpSent: 'أدخل الرمز المكون من 6 أرقام المرسل إلى',

    // Feedback & Validation Errors
    errRequired: 'هذا الحقل مطلوب',
    errInvalidEmail: 'يرجى إدخال بريد إلكتروني صحيح',
    errInvalidPhone: 'يرجى إدخال رقم هاتف مصري صحيح (11 رقماً يبدأ بـ 01)',
    errShortPassword: 'كلمة المرور يجب أن تكون 6 أحرف على الأقل',
    errPasswordMismatch: 'كلمتا المرور غير متطابقتين',
    errAgreeTerms: 'يجب الموافقة على الشروط والأحكام للمتابعة',
    errNameLength: 'الاسم يجب أن يحتوي على 3 أحرف على الأقل',
    errInvalidCredentials: 'البريد الإلكتروني/رقم الهاتف أو كلمة المرور غير صحيحة',
    errUserExists: 'هذا الحساب مسجل بالفعل، يرجى تسجيل الدخول',
    errOtpInvalid: 'رمز التحقق غير صحيح، يرجى المحاولة مرة أخرى',

    // Success Messages
    successLogin: 'تم تسجيل الدخول بنجاح! مرحباً بك 🎉',
    successRegister: 'تم إنشاء الحساب بنجاح! أهلاً بك في مكتبة ريهام 🎉',
    successResetSent: 'تم إرسال رمز التحقق بنجاح إلى هاتفك / بريدك',
    successPasswordChanged: 'تم تغيير كلمة المرور بنجاح! يمكنك الآن تسجيل الدخول',
    successLogout: 'تم تسجيل الخروج بنجاح',

    // Auth Prompt Modal
    authRequiredTitle: 'تسجيل الدخول مطلوب',
    authRequiredCartDesc: 'لإضافة المنتجات إلى سلة المشتريات ومتابعة الشراء، يرجى تسجيل الدخول أولاً.',
    authRequiredWishlistDesc: 'لحفظ منتجاتك المفضلة والرجوع إليها في أي وقت، يرجى تسجيل الدخول.',
    authRequiredReviewDesc: 'لمشاركة تقييمك ورأيك حول هذا المنتج مع باقي القراء، يرجى تسجيل الدخول.',
    loginNow: 'تسجيل الدخول الآن',
    cancel: 'إلغاء'
  },
  en: {
    // General & Brand
    storeName: 'Reham Stationery',
    storeEnglishName: 'Reham Stationery',
    langToggle: 'العربية',
    dir: 'ltr',

    // Nav & Common
    home: 'Home',
    products: 'Products',
    categories: 'Categories',
    about: 'About Us',
    contact: 'Contact Us',
    cart: 'Cart',
    wishlist: 'Wishlist',
    myOrders: 'My Orders',
    profile: 'Profile',
    login: 'Login',
    register: 'Create Account',
    logout: 'Logout',
    backToStore: 'Back to Store',

    // Auth Common
    welcomeBack: 'Welcome Back!',
    welcomeBackSub: 'Sign in to access your cart, wishlist, and track orders',
    createAccount: 'Create New Account',
    createAccountSub: 'Join us to enjoy exclusive stationery offers & seamless checkout',
    forgotPassword: 'Forgot Password?',
    forgotPasswordSub: "Don't worry, enter your email or phone to reset your password",
    rememberMe: 'Remember me on this device',
    dontHaveAccount: "Don't have an account?",
    alreadyHaveAccount: 'Already have an account?',
    or: 'or',

    // Form Fields
    fullName: 'Full Name',
    fullNamePlaceholder: 'e.g. John Doe',
    email: 'Email Address',
    emailPlaceholder: 'name@example.com',
    phone: 'Phone Number',
    phonePlaceholder: '01012345678',
    emailOrPhone: 'Email or Phone Number',
    emailOrPhonePlaceholder: 'name@example.com or 01012345678',
    password: 'Password',
    passwordPlaceholder: '••••••••',
    confirmPassword: 'Confirm Password',
    confirmPasswordPlaceholder: '••••••••',
    newPassword: 'New Password',
    newPasswordPlaceholder: '••••••••',
    agreeTerms: 'I agree to the Terms & Conditions and Privacy Policy',

    // Password strength
    weak: 'Weak',
    medium: 'Medium',
    strong: 'Strong',
    passwordHint: 'Must be at least 6 characters with letters and numbers',

    // Buttons & Actions
    signInBtn: 'Sign In',
    signingIn: 'Signing in...',
    signUpBtn: 'Create Account',
    signingUp: 'Creating account...',
    sendResetCode: 'Send Reset Code',
    sendingCode: 'Sending code...',
    resetPasswordBtn: 'Reset Password',
    resettingPassword: 'Updating...',
    resendCode: 'Resend Code',
    resendIn: 'Resend in',
    seconds: 'seconds',
    demoLogin: '⚡ One-Click Demo Account',

    // OTP / Verification
    verificationCode: 'Verification Code (OTP)',
    enterOtpSent: 'Enter the 6-digit code sent to',

    // Feedback & Validation Errors
    errRequired: 'This field is required',
    errInvalidEmail: 'Please enter a valid email address',
    errInvalidPhone: 'Please enter a valid Egyptian phone number (11 digits starting with 01)',
    errShortPassword: 'Password must be at least 6 characters long',
    errPasswordMismatch: 'Passwords do not match',
    errAgreeTerms: 'You must agree to the Terms & Conditions',
    errNameLength: 'Full Name must be at least 3 characters',
    errInvalidCredentials: 'Invalid email/phone number or password',
    errUserExists: 'An account with this email/phone already exists. Please login.',
    errOtpInvalid: 'Invalid verification code, please try again',

    // Success Messages
    successLogin: 'Logged in successfully! Welcome back 🎉',
    successRegister: 'Account created successfully! Welcome to Reham Stationery 🎉',
    successResetSent: 'Verification code sent successfully to your phone / email',
    successPasswordChanged: 'Password changed successfully! You can now log in',
    successLogout: 'Logged out successfully',

    // Auth Prompt Modal
    authRequiredTitle: 'Authentication Required',
    authRequiredCartDesc: 'To add items to your shopping cart and proceed to checkout, please log in first.',
    authRequiredWishlistDesc: 'To save items to your wishlist, please log in to your account.',
    authRequiredReviewDesc: 'To write a review and rate this product, please log in to your account.',
    loginNow: 'Login Now',
    cancel: 'Cancel'
  }
};

const LanguageContext = createContext(null);

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(() => {
    try {
      const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY);
      return saved === 'en' ? 'en' : 'ar';
    } catch {
      return 'ar';
    }
  });

  // Sync document direction and lang attribute whenever language changes
  useEffect(() => {
    const isAr = language === 'ar';
    document.documentElement.dir = isAr ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    } catch (e) {
      console.warn('Failed to save language preference', e);
    }
  }, [language]);

  const toggleLanguage = () => {
    setLanguage((prev) => (prev === 'ar' ? 'en' : 'ar'));
  };

  const isRtl = language === 'ar';
  const t = translations[language];

  return (
    <LanguageContext.Provider value={{ language, setLanguage, toggleLanguage, isRtl, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
};

