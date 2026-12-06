import React, { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  Search,
  ShoppingBag,
  Heart,
  Menu,
  X,
  BookOpen,
  Sparkles,
  ArrowLeft,
  Phone,
  MessageCircle,
  HelpCircle,
  Info,
  User,
  LogIn,
  LogOut,
  Package,
  Globe,
  ChevronDown,
  Layers,
  PenLine,
  FileText,
  Ruler,
  Backpack,
  Palette,
  Briefcase,
  Printer,
  PartyPopper,
  Moon
} from 'lucide-react';
import { STORE_CONFIG } from '../../config/storeConfig';
import { CATEGORIES } from '../../data/categoriesData';

const ICON_MAP = {
  PenLine,
  FileText,
  Ruler,
  Backpack,
  Palette,
  Briefcase,
  Printer,
  PartyPopper,
  Moon,
  BookOpen,
  Sparkles
};
import { formatPrice } from '../../utils/formatters';
import { useCart } from '../../contexts/CartContext';
import { useWishlist } from '../../contexts/WishlistContext';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { bookService } from '../../services/bookService';
import { useDebounce } from '../../hooks/useDebounce';

export const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { totalItems, subtotal } = useCart();
  const { totalWishlist } = useWishlist();
  const { user, isAuthenticated, logout } = useAuth();
  const { language, toggleLanguage, isRtl, t } = useLanguage();

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchContainerRef = useRef(null);

  // User menu dropdown state
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef(null);

  // Categories dropdown state (desktop)
  const [categoriesMenuOpen, setCategoriesMenuOpen] = useState(false);
  const categoriesMenuRef = useRef(null);
  const categoriesCloseTimeoutRef = useRef(null);

  // Mobile menu state
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  const debouncedSearch = useDebounce(searchQuery, 250);

  // Close menus on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setMobileSearchOpen(false);
    setShowSuggestions(false);
    setUserMenuOpen(false);
    setCategoriesMenuOpen(false);
  }, [location.pathname]);

  // Fetch search suggestions
  useEffect(() => {
    async function fetchSuggestions() {
      if (debouncedSearch && debouncedSearch.trim().length >= 2) {
        setIsSearching(true);
        try {
          const results = await bookService.getSearchSuggestions(debouncedSearch, 5);
          setSuggestions(results);
          setShowSuggestions(true);
        } catch (err) {
          console.error(err);
        } finally {
          setIsSearching(false);
        }
      } else {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    }
    fetchSuggestions();
  }, [debouncedSearch]);

  // Click outside and keydown to close dropdowns
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
      if (categoriesMenuRef.current && !categoriesMenuRef.current.contains(e.target)) {
        setCategoriesMenuOpen(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setShowSuggestions(false);
        setUserMenuOpen(false);
        setCategoriesMenuOpen(false);
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
      if (categoriesCloseTimeoutRef.current) clearTimeout(categoriesCloseTimeoutRef.current);
    };
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setShowSuggestions(false);
      setMobileSearchOpen(false);
      navigate(`/books?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const navLinks = [
    { name: t.home || 'الرئيسية', path: '/' },
    { name: t.categories || 'الأقسام', path: '/categories', isCategories: true },
    { name: t.products || 'المنتجات', path: '/books' },
    { name: t.about || 'من نحن', path: '/about' },
    { name: t.contact || 'تواصل معنا', path: '/contact' }
  ];

  return (
    <header className="sticky top-0 z-40 w-full glass-header transition-all duration-200">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-2 sm:gap-4">
          
          {/* Logo */}
          <div className="flex items-center gap-1.5 sm:gap-3">
            {/* Mobile Menu Toggle Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-1.5 sm:p-2 rounded-xl text-slate-700 hover:bg-slate-100 hover:text-blue-900 transition-colors"
              aria-label="القائمة الرئيسية"
            >
              {mobileMenuOpen ? <X className="w-5 h-5 sm:w-6 sm:h-6" /> : <Menu className="w-5 h-5 sm:w-6 sm:h-6" />}
            </button>

            <Link to="/" className="flex items-center gap-2 group">
              <img
                src="/logo.jpg"
                alt={STORE_CONFIG.storeName}
                className="h-10 sm:h-12 md:h-14 lg:h-16 w-auto object-contain group-hover:scale-105 transition-transform duration-200"
              />
            </Link>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1 font-semibold text-sm">
            {/* Home */}
            <NavLink
              to="/"
              className={({ isActive }) =>
                `px-3.5 py-2 rounded-xl transition-all duration-200 ${
                  isActive
                    ? 'text-blue-900 bg-blue-50 font-bold shadow-xs'
                    : 'text-slate-600 hover:text-blue-900 hover:bg-slate-100/70'
                }`
              }
            >
              {t.home || 'الرئيسية'}
            </NavLink>

            {/* Categories Link with Dropdown */}
            <div
              className="relative"
              ref={categoriesMenuRef}
              onMouseEnter={() => {
                if (categoriesCloseTimeoutRef.current) {
                  clearTimeout(categoriesCloseTimeoutRef.current);
                }
                setCategoriesMenuOpen(true);
              }}
              onMouseLeave={() => {
                categoriesCloseTimeoutRef.current = setTimeout(() => {
                  setCategoriesMenuOpen(false);
                }, 200);
              }}
            >
              <div className="flex items-center">
                <NavLink
                  to="/categories"
                  onClick={() => setCategoriesMenuOpen(false)}
                  className={({ isActive }) =>
                    `px-3 py-2 rounded-xl transition-all duration-200 flex items-center gap-1.5 ${
                      isActive || location.pathname.startsWith('/categories') || location.pathname.startsWith('/category')
                        ? 'text-blue-900 bg-blue-50 font-bold shadow-xs'
                        : 'text-slate-600 hover:text-blue-900 hover:bg-slate-100/70'
                    }`
                  }
                >
                  <Layers className="w-4 h-4 text-[#e4007f]" />
                  <span>{t.categories || 'الأقسام'}</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setCategoriesMenuOpen((prev) => !prev);
                    }}
                    className="p-0.5 rounded hover:bg-slate-200/50 transition-colors"
                    aria-expanded={categoriesMenuOpen}
                    aria-label="عرض قائمة الأقسام والتصنيفات"
                  >
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${
                        categoriesMenuOpen ? 'rotate-180 text-blue-900' : 'text-slate-400'
                      }`}
                    />
                  </button>
                </NavLink>
              </div>

              {/* Categories Dropdown Menu */}
              {categoriesMenuOpen && (
                <div
                  className={`absolute top-full mt-2 ${
                    isRtl ? 'right-0' : 'left-0'
                  } w-[520px] bg-white rounded-2xl shadow-2xl border border-slate-100 py-3 px-3 z-50 animate-fade-in text-right`}
                  dir={isRtl ? 'rtl' : 'ltr'}
                >
                  {/* Dropdown Header */}
                  <div className="flex items-center justify-between px-3 pb-2.5 mb-2 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <Layers className="w-4 h-4 text-[#2d126b]" />
                      <span className="text-xs font-black text-slate-900 uppercase tracking-wider">
                        أقسام المتجر (10 أقسام متكاملة)
                      </span>
                    </div>
                    <Link
                      to="/categories"
                      onClick={() => setCategoriesMenuOpen(false)}
                      className="text-[11px] font-bold text-[#e4007f] hover:underline flex items-center gap-1"
                    >
                      <span>عرض صفحة الأقسام</span>
                      <ArrowLeft className="w-3 h-3" />
                    </Link>
                  </div>

                  {/* 2-Column Grid of 10 Categories */}
                  <div className="grid grid-cols-2 gap-1.5 max-h-[380px] overflow-y-auto p-1">
                    {CATEGORIES.map((cat) => {
                      const CatIcon = ICON_MAP[cat.icon] || Sparkles;
                      return (
                        <Link
                          key={cat.id}
                          to={`/books?category=${cat.id}`}
                          onClick={() => setCategoriesMenuOpen(false)}
                          className="flex items-center gap-2.5 p-2 rounded-xl hover:bg-purple-50/70 transition-colors group border border-transparent hover:border-purple-100"
                        >
                          <div
                            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                              cat.bgColor || 'bg-purple-50'
                            } ${cat.textColor || 'text-[#2d126b]'} group-hover:scale-105 transition-transform`}
                          >
                            <CatIcon className="w-4 h-4" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-xs font-bold text-slate-800 group-hover:text-[#2d126b] truncate">
                              {cat.name}
                            </div>
                            <div className="text-[10px] text-slate-400 truncate">
                              {cat.nameEn}
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>

                  {/* Dropdown Footer CTA */}
                  <div className="mt-2 pt-2 border-t border-slate-100 px-1">
                    <Link
                      to="/categories"
                      onClick={() => setCategoriesMenuOpen(false)}
                      className="flex items-center justify-center gap-2 w-full py-2 px-3 rounded-xl bg-purple-50 hover:bg-[#2d126b] text-[#2d126b] hover:text-white font-bold text-xs transition-colors"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#e4007f]" />
                      <span>تصفح دليل الأقسام والخدمات بالكامل (10)</span>
                      <ArrowLeft className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Products */}
            <NavLink
              to="/books"
              className={({ isActive }) =>
                `px-3.5 py-2 rounded-xl transition-all duration-200 ${
                  isActive
                    ? 'text-blue-900 bg-blue-50 font-bold shadow-xs'
                    : 'text-slate-600 hover:text-blue-900 hover:bg-slate-100/70'
                }`
              }
            >
              {t.products || 'المنتجات'}
            </NavLink>

            {/* About */}
            <NavLink
              to="/about"
              className={({ isActive }) =>
                `px-3.5 py-2 rounded-xl transition-all duration-200 ${
                  isActive
                    ? 'text-blue-900 bg-blue-50 font-bold shadow-xs'
                    : 'text-slate-600 hover:text-blue-900 hover:bg-slate-100/70'
                }`
              }
            >
              {t.about || 'من نحن'}
            </NavLink>

            {/* Contact */}
            <NavLink
              to="/contact"
              className={({ isActive }) =>
                `px-3.5 py-2 rounded-xl transition-all duration-200 ${
                  isActive
                    ? 'text-blue-900 bg-blue-50 font-bold shadow-xs'
                    : 'text-slate-600 hover:text-blue-900 hover:bg-slate-100/70'
                }`
              }
            >
              {t.contact || 'تواصل معنا'}
            </NavLink>
          </nav>

          {/* Desktop Search Bar with Live Suggestions */}
          <div className="hidden md:flex flex-1 max-w-md relative" ref={searchContainerRef}>
            <form onSubmit={handleSearchSubmit} className="w-full relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => {
                  if (suggestions.length > 0) setShowSuggestions(true);
                }}
                placeholder="ابحث بالاسم، القسم، الصنف، أو الخدمة..."
                className="w-full pl-10 pr-11 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:border-blue-700 focus:ring-2 focus:ring-blue-500/20 text-xs sm:text-sm text-slate-800 transition-all placeholder:text-slate-400"
              />
              <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />

              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSuggestions([]);
                    setShowSuggestions(false);
                  }}
                  className="w-5 h-5 rounded-full bg-slate-200 hover:bg-slate-300 text-slate-600 flex items-center justify-center absolute left-3 top-1/2 -translate-y-1/2 text-xs"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </form>

            {/* Suggestions Dropdown */}
            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute top-full mt-2 w-full bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50 animate-fade-in overflow-hidden">
                <div className="px-3 py-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-50">
                  اقتراحات البحث
                </div>
                {suggestions.map((item) => (
                  <Link
                    key={item.id}
                    to={`/book/${item.id}`}
                    onClick={() => setShowSuggestions(false)}
                    className="flex items-center gap-3 px-3 py-2.5 hover:bg-blue-50/60 transition-colors"
                  >
                    <img
                      src={item.cover}
                      alt={item.title}
                      className="w-10 h-13 object-cover rounded-md shadow-xs shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-bold text-slate-800 line-clamp-1">
                        {item.title}
                      </div>
                      <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                        <span>{item.author}</span>
                        <span>•</span>
                        <span className="text-blue-600 font-semibold">{formatPrice(item.price)}</span>
                      </div>
                    </div>
                    <ArrowLeft className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  </Link>
                ))}
                <div className="pt-2 px-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={handleSearchSubmit}
                    className="w-full text-center py-2 text-xs font-bold text-blue-800 hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    عرض جميع النتائج لـ "{searchQuery}"
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Action Icons: Language, Auth, Wishlist, Mobile Search Toggle, Cart */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            {/* Language Switcher Pill */}
            <button
              type="button"
              onClick={toggleLanguage}
              className="hidden lg:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold text-slate-600 hover:text-[#2d126b] hover:bg-slate-100 transition-colors"
              title="تغيير لغة العرض / Switch Language"
            >
              <Globe className="w-3.5 h-3.5 text-[#e4007f]" />
              <span>{t.langToggle}</span>
            </button>

            {/* User Auth Dropdown (Desktop) / Login Button */}
            {isAuthenticated ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  type="button"
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl hover:bg-slate-100 text-slate-800 transition-colors border border-slate-200/60"
                  aria-expanded={userMenuOpen}
                  aria-label="قائمة المستخدم"
                >
                  <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-gradient-to-tr from-[#2d126b] to-[#e4007f] text-white flex items-center justify-center font-black text-xs shadow-xs">
                    {user?.fullName ? user.fullName.charAt(0).toUpperCase() : 'U'}
                  </div>
                  <span className="hidden md:inline-block text-xs font-bold max-w-[90px] truncate text-slate-900">
                    {user?.fullName ? user.fullName.split(' ')[0] : 'حسابي'}
                  </span>
                  <ChevronDown className={`w-3.5 h-3.5 text-slate-400 hidden md:block transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                {userMenuOpen && (
                  <div className={`absolute top-full mt-2 ${isRtl ? 'left-0' : 'right-0'} w-56 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50 animate-fade-in text-right`} dir={isRtl ? 'rtl' : 'ltr'}>
                    <div className="px-4 py-2 border-b border-slate-100">
                      <p className="text-xs font-bold text-slate-900 truncate">{user?.fullName}</p>
                      <p className="text-[11px] text-slate-500 truncate" dir="ltr">{user?.email}</p>
                    </div>
                    <Link
                      to="/profile"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-purple-50 hover:text-[#2d126b] transition-colors"
                    >
                      <User className="w-4 h-4 text-purple-600" />
                      <span>{t.profile}</span>
                    </Link>
                    <Link
                      to="/my-orders"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-purple-50 hover:text-[#2d126b] transition-colors"
                    >
                      <Package className="w-4 h-4 text-blue-600" />
                      <span>{t.myOrders}</span>
                    </Link>
                    <Link
                      to="/books?filter=wishlist"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                    >
                      <Heart className="w-4 h-4 text-rose-500" />
                      <span>{t.wishlist}</span>
                    </Link>
                    <div className="my-1 border-t border-slate-100" />
                    <button
                      type="button"
                      onClick={() => {
                        setUserMenuOpen(false);
                        logout();
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>{t.logout}</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs font-bold text-[#2d126b] bg-purple-50 hover:bg-purple-100 border border-purple-200/60 shadow-xs transition-colors"
              >
                <LogIn className="w-4 h-4 text-[#e4007f]" />
                <span className="hidden sm:inline">{t.login}</span>
              </Link>
            )}

            {/* Mobile Search Button */}
            <button
              type="button"
              onClick={() => setMobileSearchOpen(!mobileSearchOpen)}
              className="md:hidden p-2 rounded-xl text-slate-700 hover:bg-slate-100 hover:text-blue-900 transition-colors"
              aria-label="بحث"
            >
              <Search className="w-5 h-5" />
            </button>

            {/* Wishlist Link */}
            <Link
              to="/books?filter=wishlist"
              className="relative p-2 rounded-xl text-slate-700 hover:bg-slate-100 hover:text-rose-600 transition-colors"
              aria-label="قائمة المفضلة"
            >
              <Heart className="w-5 h-5" />
              {totalWishlist > 0 && (
                <span className="absolute top-1 left-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center animate-pulse">
                  {totalWishlist}
                </span>
              )}
            </Link>

            {/* Cart Button */}
            <Link
              to="/cart"
              id="navbar-cart-btn"
              className="flex items-center gap-2 sm:gap-2.5 px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-xl bg-blue-900 hover:bg-blue-800 text-white transition-all duration-200 shadow-xs active:scale-95 group"
              aria-label="سلة المشتريات"
            >
              <div className="relative">
                <ShoppingBag className="w-5 h-5 group-hover:scale-110 transition-transform" />
                {totalItems > 0 && (
                  <span className="absolute -top-2 -right-2 w-4.5 h-4.5 sm:w-5 sm:h-5 rounded-full bg-[#e4007f] text-white text-[10px] sm:text-xs font-black flex items-center justify-center shadow-xs border-2 border-white">
                    {totalItems}
                  </span>
                )}
              </div>
              <div className="hidden sm:flex flex-col text-right">
                <span className="text-[10px] text-blue-200 leading-tight">السلة</span>
                <span className="text-xs font-black font-mono leading-tight">
                  {formatPrice(subtotal)}
                </span>
              </div>
            </Link>
          </div>

        </div>

        {/* Mobile Search Input Row */}
        {mobileSearchOpen && (
          <div className="md:hidden pb-3 pt-1 animate-fade-in">
            <form onSubmit={handleSearchSubmit} className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
                placeholder="ابحث باسم الكتاب، القسم، أو التصنيف..."
                className="w-full pl-10 pr-10 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm text-slate-800 focus:outline-none focus:border-blue-800 shadow-xs"
              />
              <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="w-5 h-5 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center absolute left-3 top-1/2 -translate-y-1/2 text-xs"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </form>
          </div>
        )}
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 top-16 sm:top-20 z-50 flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs animate-fade-in"
            onClick={() => setMobileMenuOpen(false)}
          />

          {/* Drawer Sheet */}
          <div className="relative w-[85%] max-w-sm bg-white h-full shadow-2xl p-4 sm:p-6 pb-28 flex flex-col justify-between overflow-y-auto animate-fade-in z-10 border-l border-slate-100">
            <div className="space-y-6">
              {/* Drawer Header Brand & Language */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <img src="/logo.jpg" alt={STORE_CONFIG.storeName} className="h-10 w-auto object-contain" />
                <button
                  type="button"
                  onClick={toggleLanguage}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-purple-50 text-[#2d126b] border border-purple-200/60"
                >
                  <Globe className="w-3.5 h-3.5 text-[#e4007f]" />
                  <span>{t.langToggle}</span>
                </button>
              </div>

              {/* Mobile User Authentication Section */}
              {isAuthenticated ? (
                <div className="p-3.5 rounded-2xl bg-purple-50/70 border border-purple-100 space-y-2.5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#2d126b] to-[#e4007f] text-white flex items-center justify-center font-black text-sm">
                      {user?.fullName ? user.fullName.charAt(0).toUpperCase() : 'U'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate">{user?.fullName}</p>
                      <p className="text-[11px] text-slate-500 truncate" dir="ltr">{user?.email}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-1 border-t border-purple-100/60 text-xs font-bold">
                    <Link
                      to="/profile"
                      onClick={() => setMobileMenuOpen(false)}
                      className="p-2 rounded-xl bg-white text-[#2d126b] text-center shadow-2xs hover:bg-purple-100"
                    >
                      {t.profile}
                    </Link>
                    <Link
                      to="/my-orders"
                      onClick={() => setMobileMenuOpen(false)}
                      className="p-2 rounded-xl bg-white text-[#2d126b] text-center shadow-2xs hover:bg-purple-100"
                    >
                      {t.myOrders}
                    </Link>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      logout();
                    }}
                    className="w-full text-center text-xs font-semibold text-rose-600 hover:text-rose-800 pt-1"
                  >
                    {t.logout}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-2.5 px-3 rounded-xl bg-[#2d126b] text-white font-bold text-xs text-center shadow-xs"
                  >
                    {t.login}
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs text-center"
                  >
                    {t.register}
                  </Link>
                </div>
              )}

              {/* Navigation Links */}
              <nav className="flex flex-col gap-1.5 font-bold text-sm text-slate-700">
                {navLinks.map((link) => (
                  <NavLink
                    key={link.path}
                    to={link.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center justify-between px-4 py-3 rounded-xl transition-colors ${
                        isActive
                          ? 'bg-blue-50 text-blue-900 font-black'
                          : 'hover:bg-slate-50 hover:text-blue-900'
                      }`
                    }
                  >
                    <span>{link.name}</span>
                    <ArrowLeft className="w-4 h-4 text-slate-400" />
                  </NavLink>
                ))}
              </nav>

              {/* Quick Categories list */}
              <div className="pt-2">
                <div className="flex items-center justify-between mb-2 px-2">
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    أقسام الأدوات والمكتبة (10)
                  </div>
                  <Link
                    to="/categories"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-[11px] font-bold text-[#e4007f] hover:underline flex items-center gap-0.5"
                  >
                    <span>عرض الكل</span>
                    <ArrowLeft className="w-3 h-3" />
                  </Link>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {CATEGORIES.map((cat) => {
                    const CatIcon = ICON_MAP[cat.icon] || Sparkles;
                    return (
                      <Link
                        key={cat.id}
                        to={`/books?category=${cat.id}`}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 hover:bg-purple-50 text-slate-700 hover:text-[#2d126b] font-semibold transition-colors"
                      >
                        <CatIcon className="w-3.5 h-3.5 text-[#e4007f] shrink-0" />
                        <span className="truncate">{cat.name}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Drawer Footer Contact */}
            <div className="pt-6 border-t border-slate-100 space-y-3">
              <a
                href={`https://wa.me/${STORE_CONFIG.whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-emerald-600 text-white font-bold text-xs shadow-md shadow-emerald-600/20"
              >
                <MessageCircle className="w-4 h-4" />
                <span>تواصل معنا عبر واتساب</span>
              </a>

              <div className="text-center text-[11px] text-slate-400">
                {STORE_CONFIG.slogan}
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
