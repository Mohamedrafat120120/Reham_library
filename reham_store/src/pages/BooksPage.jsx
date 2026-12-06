import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams, useParams } from 'react-router-dom';
import { Filter, SlidersHorizontal, X, Search, RotateCcw, BookOpen, Package, MessageCircle } from 'lucide-react';
import { FilterSidebar } from '../components/books/FilterSidebar';
import { SortDropdown } from '../components/books/SortDropdown';
import { SearchBar } from '../components/books/SearchBar';
import { BookCard } from '../components/common/BookCard';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { EmptyState } from '../components/common/EmptyState';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { bookService } from '../services/bookService';
import { useWishlist } from '../contexts/WishlistContext';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { CATEGORIES } from '../data/categoriesData';
import { STORE_CONFIG } from '../config/storeConfig';

export const BooksPage = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { categoryId: routeCategoryParam } = useParams();
  const { wishlist } = useWishlist();
  const { isAuthenticated } = useAuth();
  const { t } = useLanguage();

  // Match category from route param or search param (supports both id and slug)
  const matchedInitialCat = routeCategoryParam
    ? CATEGORIES.find((c) => c.id === routeCategoryParam || c.slug === routeCategoryParam)
    : null;
  const initialCategoryParam = matchedInitialCat
    ? matchedInitialCat.id
    : searchParams.get('category') || 'all';

  const searchParam = searchParams.get('search') || '';
  const sortParam = searchParams.get('sort') || 'newest';
  const filterParam = searchParams.get('filter') || '';

  const [selectedCategory, setSelectedCategory] = useState(initialCategoryParam);
  const [searchQuery, setSearchQuery] = useState(searchParam);
  const [sortBy, setSortBy] = useState(sortParam);
  const [priceRange, setPriceRange] = useState(700);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  // Data fetching state
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [totalBooks, setTotalBooks] = useState(0);

  // Sync state when URL params change
  useEffect(() => {
    const matched = routeCategoryParam
      ? CATEGORIES.find((c) => c.id === routeCategoryParam || c.slug === routeCategoryParam)
      : null;
    const cat = matched ? matched.id : searchParams.get('category') || 'all';

    setSelectedCategory(cat);
    setSearchQuery(searchParams.get('search') || '');
    setSortBy(searchParams.get('sort') || 'newest');
    setPage(1);
  }, [searchParams, routeCategoryParam]);

  // Load books
  useEffect(() => {
    async function loadCatalog() {
      setLoading(true);
      try {
        if (filterParam === 'wishlist') {
          if (!isAuthenticated) {
            navigate(`/login?redirect=${encodeURIComponent('/books?filter=wishlist')}`, { replace: true });
            return;
          }
          // Filter by wishlist items
          setBooks(wishlist);
          setTotalBooks(wishlist.length);
          setHasMore(false);
        } else {
          const res = await bookService.getBooks({
            search: searchQuery,
            category: selectedCategory,
            sort: sortBy,
            maxPrice: priceRange,
            inStockOnly,
            page,
            limit: 12
          });

          if (filterParam === 'offers') {
            const offerBooks = res.books.filter((b) => b.isSpecialOffer || (b.oldPrice && b.oldPrice > b.price));
            setBooks(offerBooks);
            setTotalBooks(offerBooks.length);
          } else {
            setBooks(res.books);
            setTotalBooks(res.total);
            setHasMore(res.hasMore);
          }
        }
      } catch (err) {
        console.error('Failed to load books catalog:', err);
      } finally {
        setLoading(false);
      }
    }

    loadCatalog();
  }, [selectedCategory, searchQuery, sortBy, priceRange, inStockOnly, page, filterParam, wishlist]);

  const handleCategoryChange = (newCat) => {
    setSelectedCategory(newCat);
    if (routeCategoryParam) {
      if (newCat === 'all') {
        navigate('/books');
      } else {
        navigate(`/books?category=${newCat}`);
      }
    } else {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        if (newCat === 'all') next.delete('category');
        else next.set('category', newCat);
        return next;
      });
    }
    setPage(1);
  };

  const handleSearchChange = (val) => {
    setSearchQuery(val);
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (!val) next.delete('search');
      else next.set('search', val);
      return next;
    });
    setPage(1);
  };

  const handleSortChange = (newSort) => {
    setSortBy(newSort);
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('sort', newSort);
      return next;
    });
  };

  const handleResetFilters = () => {
    setSelectedCategory('all');
    setSearchQuery('');
    setSortBy('newest');
    setPriceRange(700);
    setInStockOnly(false);
    if (routeCategoryParam) {
      navigate('/books');
    } else {
      setSearchParams({});
    }
    setPage(1);
  };

  // Find active category label
  const activeCategoryObj = CATEGORIES.find(
    (c) => c.id === selectedCategory || c.slug === selectedCategory
  );
  const pageTitle = filterParam === 'wishlist'
    ? 'قائمة المنتجات المفضلة'
    : filterParam === 'offers'
    ? 'عروض وتخفيضات الأدوات والكتب'
    : activeCategoryObj
    ? `قسم ${activeCategoryObj.name}`
    : 'كتالوج المنتجات والأدوات المكتبية';

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Breadcrumbs */}
        <Breadcrumbs
          items={[
            { label: t.home || 'الرئيسية', href: '/' },
            { label: t.categories || 'الأقسام', href: '/categories' },
            { label: t.products || 'المنتجات والأدوات', href: '/books' },
            ...(activeCategoryObj ? [{ label: activeCategoryObj.name }] : [])
          ]}
        />

        {/* Header Title Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 py-3 sm:py-4 mb-4 sm:mb-6">
          <div>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-slate-900">
              {pageTitle}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              يتم عرض {books.length} من إجمالي {totalBooks} منتج متوفر
            </p>
          </div>

          {/* Quick Search Bar */}
          <div className="w-full sm:w-72 md:w-80">
            <SearchBar
              value={searchQuery}
              onChange={handleSearchChange}
              onClear={() => handleSearchChange('')}
              placeholder="ابحث بالاسم أو القسم أو الصنف..."
            />
          </div>
        </div>

        {/* Active Filter Chips */}
        {(selectedCategory !== 'all' || searchQuery || priceRange < 700 || inStockOnly || filterParam) && (
          <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap mb-4 sm:mb-6 p-2.5 sm:p-3 bg-white rounded-xl border border-slate-200/80 text-xs">
            <span className="font-bold text-slate-500 text-[11px] sm:text-xs">الفلاتر:</span>
            
            {selectedCategory !== 'all' && (
              <span className="inline-flex items-center gap-1 bg-blue-50 text-blue-800 font-bold px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg text-[11px] sm:text-xs">
                {activeCategoryObj?.name || selectedCategory}
                <button type="button" onClick={() => handleCategoryChange('all')} aria-label="إزالة فلتر القسم">
                  <X className="w-3.5 h-3.5 hover:text-blue-950" />
                </button>
              </span>
            )}

            {searchQuery && (
              <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-900 font-bold px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg text-[11px] sm:text-xs">
                بحث: "{searchQuery}"
                <button type="button" onClick={() => handleSearchChange('')} aria-label="إزالة نص البحث">
                  <X className="w-3.5 h-3.5 hover:text-amber-950" />
                </button>
              </span>
            )}

            {priceRange < 700 && (
              <span className="inline-flex items-center gap-1 bg-purple-50 text-purple-900 font-bold px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg text-[11px] sm:text-xs">
                أقل من {priceRange} ج.م
                <button type="button" onClick={() => setPriceRange(700)} aria-label="إزالة حد السعر">
                  <X className="w-3.5 h-3.5 hover:text-purple-950" />
                </button>
              </span>
            )}

            {inStockOnly && (
              <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-900 font-bold px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg text-[11px] sm:text-xs">
                متوفر بالمخزون
                <button type="button" onClick={() => setInStockOnly(false)} aria-label="إزالة فلتر المخزون">
                  <X className="w-3.5 h-3.5 hover:text-emerald-950" />
                </button>
              </span>
            )}

            <button
              type="button"
              onClick={handleResetFilters}
              className="text-slate-400 hover:text-rose-600 font-semibold mr-auto transition-colors flex items-center gap-1 text-[11px] sm:text-xs cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>مسح الكل</span>
            </button>
          </div>
        )}

        {/* Main Content Layout: Sidebar + Grid */}
        <div className="flex items-start gap-6 lg:gap-8">
          {/* Desktop Filter Sidebar */}
          <FilterSidebar
            selectedCategory={selectedCategory}
            onCategoryChange={handleCategoryChange}
            priceRange={priceRange}
            onPriceChange={setPriceRange}
            inStockOnly={inStockOnly}
            onInStockChange={setInStockOnly}
            onResetFilters={handleResetFilters}
            totalResults={totalBooks}
            isMobileOpen={isMobileFilterOpen}
            onMobileClose={() => setIsMobileFilterOpen(false)}
          />

          {/* Catalog Grid Area */}
          <div className="flex-1 min-w-0">
            {/* Top Controls: Mobile Filter Trigger + Sort Dropdown */}
            <div className="flex items-center justify-between gap-3 mb-4 sm:mb-6 bg-white p-2.5 sm:p-4 rounded-2xl border border-slate-200/80 shadow-xs">
              <button
                type="button"
                onClick={() => setIsMobileFilterOpen(true)}
                className="lg:hidden flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs sm:text-sm font-bold transition-colors cursor-pointer"
              >
                <SlidersHorizontal className="w-4 h-4 text-blue-900" />
                <span>الفلاتر ({totalBooks})</span>
              </button>

              <div className="flex items-center gap-1.5 sm:gap-2 mr-auto">
                <span className="hidden sm:inline text-xs font-bold text-slate-500">
                  ترتيب حسب:
                </span>
                <SortDropdown value={sortBy} onChange={handleSortChange} />
              </div>
            </div>

            {/* Books Grid / Empty / Loading */}
            {loading ? (
              <LoadingSpinner text="جاري تحميل المنتجات..." />
            ) : books.length === 0 ? (
              <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200/80 text-center space-y-4 shadow-xs animate-fade-in">
                <div className="w-16 h-16 rounded-2xl bg-purple-50 text-[#2d126b] flex items-center justify-center mx-auto mb-2 border border-purple-100">
                  <Package className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">
                  {activeCategoryObj ? `أهلاً بك في قسم ${activeCategoryObj.name}` : 'لم يتم العثور على أي منتجات مطابقة'}
                </h3>
                <p className="text-sm text-slate-500 max-w-lg mx-auto leading-relaxed">
                  {activeCategoryObj ? (
                    <>
                      تشكيلة <strong>{activeCategoryObj.name}</strong> متوفرة بالكامل داخل فرع مكتبة ريهام، ونقوم بتجهيز وشحن أي طلب منها فوراً عبر واتساب. أرسل استفسارك أو طلبك وسنوافيك بالأسعار والصور فوراً!
                    </>
                  ) : (
                    'جرب البحث بكلمة أخرى أو تعديل معايير الفلترة والتصنيف للوصول إلى المنتجات المطلوبة.'
                  )}
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-3">
                  <a
                    href={`https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(`مرحباً مكتبة ريهام، أود الاستفسار والطلب من قسم ${activeCategoryObj?.name || 'الأدوات والمستلزمات'}`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm shadow-md transition-all active:scale-95"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>طلب مباشر واستفسار عبر واتساب</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm transition-all active:scale-95 cursor-pointer"
                  >
                    <span>عرض جميع الأقسام المتاحة</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-8">
                <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-3 gap-4 sm:gap-6">
                  {books.map((book) => (
                    <BookCard key={book.id} book={book} />
                  ))}
                </div>

                {/* Pagination / Load More */}
                {hasMore && (
                  <div className="text-center pt-6">
                    <button
                      type="button"
                      onClick={() => setPage((p) => p + 1)}
                      className="px-8 py-3.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 font-bold text-sm shadow-xs transition-all"
                    >
                      تحميل المزيد من الكتب...
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
