import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  Heart,
  Truck,
  ShieldCheck,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Share2,
  BookOpen,
  ArrowRight,
  Zap,
  Star
} from 'lucide-react';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { StarRating } from '../components/common/StarRating';
import { QuantitySelector } from '../components/common/QuantitySelector';
import { BookCard } from '../components/common/BookCard';
import { InstaPayBox } from '../components/common/InstaPayBox';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { bookService } from '../services/bookService';
import { reviewsApi } from '../services/api/reviews.api';
import { useCart } from '../contexts/CartContext';
import { useWishlist } from '../contexts/WishlistContext';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { formatPrice, calculateDiscount } from '../utils/formatters';
import { STORE_CONFIG } from '../config/storeConfig';

export const BookDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, isInCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { isAuthenticated, showAuthPrompt } = useAuth();
  const { addToast } = useToast();

  const [book, setBook] = useState(null);
  const [relatedBooks, setRelatedBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('description'); // 'description' | 'specifications' | 'reviews'

  // Reviews state
  const [reviewsList, setReviewsList] = useState([]);
  const [newReviewText, setNewReviewText] = useState('');
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  useEffect(() => {
    async function loadBook() {
      setLoading(true);
      try {
        const data = await bookService.getBookById(id);
        setBook(data);
        setSelectedImage(data.cover);
        setQuantity(1);

        const [related, revRes] = await Promise.all([
          bookService.getRelatedBooks(data.id, data.categoryId, 4),
          reviewsApi.getProductReviews(data.id).catch(() => ({ reviews: [] }))
        ]);
        setRelatedBooks(related);
        setReviewsList(
          (revRes.reviews || []).map((r) => ({
            id: r.id,
            name: r.userName || r.user?.fullName || 'عميل المتجر',
            rating: r.rating,
            comment: r.comment,
            isVerifiedPurchase: Boolean(r.isVerifiedPurchase),
            createdAt: r.createdAt
          }))
        );
      } catch (err) {
        console.error('Failed to load book details:', err);
      } finally {
        setLoading(false);
      }
    }

    loadBook();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  if (loading) {
    return <LoadingSpinner text="جاري تحميل تفاصيل الكتاب..." fullPage={true} />;
  }

  if (!book) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-8 text-center">
        <h2 className="text-xl font-bold text-slate-800 mb-2">الكتاب غير متوفر أو تم حذفه</h2>
        <Link to="/books" className="text-blue-700 font-bold text-sm underline">
          العودة لتصفح الكتالوج
        </Link>
      </div>
    );
  }

  const discount = calculateDiscount(book.oldPrice, book.price);
  const inCart = isInCart(book.id);
  const isWished = isInWishlist(book.id);

  const handleAddToCart = () => {
    addToCart(book, quantity);
  };

  const handleBuyNow = async () => {
    const success = await addToCart(book, quantity, false);
    if (success) {
      navigate('/checkout');
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      showAuthPrompt({
        title: 'تسجيل الدخول مطلوب لإضافة تقييم',
        message: 'يرجى تسجيل الدخول بحسابك لتتمكن من إضافة تقييم وتعليق على المنتج.',
        redirectTo: window.location.pathname
      });
      return;
    }
    if (!newReviewText.trim() || newReviewText.trim().length < 3) {
      addToast('يرجى كتابة تعليق لا يقل عن 3 أحرف', 'error');
      return;
    }
    setIsSubmittingReview(true);
    try {
      const res = await reviewsApi.createReview(book.id, {
        rating: newReviewRating,
        comment: newReviewText.trim()
      });
      const r = res.data?.review;
      if (r) {
        setReviewsList((prev) => [
          {
            id: r.id,
            name: r.userName || 'أنت',
            rating: r.rating,
            comment: r.comment,
            isVerifiedPurchase: Boolean(r.isVerifiedPurchase),
            createdAt: r.createdAt
          },
          ...prev
        ]);
      }
      setNewReviewText('');
      addToast('تم نشر تقييمك بنجاح! شكراً لمشاركتك 🌟', 'success');
    } catch (err) {
      addToast(err.message || 'تعذر نشر التقييم', 'error');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: book.title,
        text: `تصفح كتاب "${book.title}" على ${STORE_CONFIG.storeName}`,
        url: window.location.href
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      addToast('تم نسخ رابط الكتاب للمشاركة 🔗', 'info');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-6 sm:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Breadcrumbs */}
        <Breadcrumbs
          items={[
            { label: 'الكتب', href: '/books' },
            { label: book.categoryName, href: `/books?category=${book.categoryId}` },
            { label: book.title }
          ]}
        />

        {/* Main Product Showcase Card */}
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-4 sm:p-8 lg:p-10 mb-8 sm:mb-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 items-start">
            
            {/* Left/Image Gallery Column (5 cols) */}
            <div className="lg:col-span-5 space-y-4">
              {/* Main Cover View */}
              <div className="relative aspect-[3/4] w-full max-w-sm mx-auto lg:max-w-none rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 shadow-md">
                <img
                  src={selectedImage || book.cover}
                  alt={book.title}
                  className="w-full h-full object-cover"
                />

                {/* Badges */}
                <div className="absolute top-3 right-3 sm:top-4 sm:right-4 flex flex-col gap-1.5 sm:gap-2 pointer-events-none">
                  {discount > 0 && (
                    <span className="bg-rose-600 text-white text-[11px] sm:text-xs font-black px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-xl shadow-md">
                      خصم {discount}%
                    </span>
                  )}
                  {book.badge && (
                    <span className="bg-[#e4007f] text-white text-[11px] sm:text-xs font-bold px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-xl shadow-md">
                      {book.badge}
                    </span>
                  )}
                </div>

                {/* Floating Wishlist & Share */}
                <div className="absolute top-3 left-3 sm:top-4 sm:left-4 flex flex-col gap-1.5 sm:gap-2">
                  <button
                    type="button"
                    onClick={() => toggleWishlist(book)}
                    className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center backdrop-blur-md shadow-md transition-all cursor-pointer ${
                      isWished
                        ? 'bg-rose-50 text-rose-600 scale-110'
                        : 'bg-white/90 text-slate-600 hover:text-rose-600'
                    }`}
                    aria-label="المفضلة"
                  >
                    <Heart className={`w-4 h-4 sm:w-5 sm:h-5 ${isWished ? 'fill-rose-600' : ''}`} />
                  </button>

                  <button
                    type="button"
                    onClick={handleShare}
                    className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/90 text-slate-600 hover:text-blue-900 flex items-center justify-center backdrop-blur-md shadow-md transition-all cursor-pointer"
                    aria-label="مشاركة رابط الكتاب"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Thumbnails Gallery */}
              {book.gallery && book.gallery.length > 1 && (
                <div className="flex items-center gap-2.5 sm:gap-3 overflow-x-auto pb-2 scrollbar-none">
                  {book.gallery.map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedImage(img)}
                      className={`w-14 h-18 sm:w-16 sm:h-20 rounded-xl overflow-hidden border-2 transition-all shrink-0 cursor-pointer ${
                        selectedImage === img
                          ? 'border-blue-900 shadow-md scale-105'
                          : 'border-slate-200 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right/Info & Buying Column (7 cols) */}
            <div className="lg:col-span-7 space-y-4 sm:space-y-6">
              
              {/* Category & Stock */}
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <Link
                  to={`/books?category=${book.categoryId}`}
                  className="text-xs font-bold text-blue-800 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-full transition-colors"
                >
                  {book.categoryName}
                </Link>

                <div className="flex items-center gap-1.5 text-xs font-bold">
                  {book.stock > 0 ? (
                    <span className="flex items-center gap-1 text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>متوفر بالمخزون ({book.stock} نسخة)</span>
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-rose-600 bg-rose-50 px-2.5 py-1 rounded-full">
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span>نفدت الكمية حالياً</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Book Title */}
              <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-slate-900 leading-snug">
                {book.title}
              </h1>

              {/* Author & Rating */}
              <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs sm:text-sm text-slate-600 pb-3 sm:pb-4 border-b border-slate-100">
                <div>
                  <span className="text-slate-400">المؤلف: </span>
                  <strong className="text-slate-800 font-bold">{book.author}</strong>
                </div>
                <span>•</span>
                <StarRating rating={book.rating} reviewsCount={book.reviewsCount} size="md" />
              </div>

              {/* Price Row */}
              <div className="bg-slate-50/70 border border-slate-100 p-3.5 sm:p-4 rounded-2xl flex flex-wrap items-baseline gap-3 sm:gap-4">
                <div className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-950 font-mono">
                  {formatPrice(book.price)}
                </div>
                {book.oldPrice && book.oldPrice > book.price && (
                  <div className="flex items-center gap-2">
                    <span className="text-sm sm:text-lg text-slate-400 line-through font-mono">
                      {formatPrice(book.oldPrice)}
                    </span>
                    <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md">
                      توفير {formatPrice(book.oldPrice - book.price)}
                    </span>
                  </div>
                )}
              </div>

              {/* Short Excerpt */}
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {book.description}
              </p>

              {/* Actions Area */}
              <div className="space-y-4 pt-2">
                <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                  <span className="text-xs font-bold text-slate-700">تحديد الكمية:</span>
                  <QuantitySelector
                    quantity={quantity}
                    max={book.stock || 20}
                    onChange={setQuantity}
                    size="md"
                  />
                  <span className="text-xs text-slate-400">
                    الإجمالي: <strong className="text-slate-800 font-mono">{formatPrice(book.price * quantity)}</strong>
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <button
                    type="button"
                    onClick={handleAddToCart}
                    className="w-full sm:flex-1 flex items-center justify-center gap-2 py-3.5 sm:py-4 rounded-2xl bg-blue-900 hover:bg-blue-800 text-white font-bold text-xs sm:text-sm shadow-md shadow-blue-900/10 transition-all active:scale-95 cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
                    <span>أضف إلى السلة</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleBuyNow}
                    className="w-full sm:flex-1 flex items-center justify-center gap-2 py-3.5 sm:py-4 rounded-2xl bg-[#e4007f] hover:bg-[#cc0072] text-white font-black text-xs sm:text-sm shadow-md shadow-[#e4007f]/25 transition-all active:scale-95 cursor-pointer"
                  >
                    <Zap className="w-4 h-4 sm:w-5 sm:h-5" />
                    <span>شراء الآن والدفع عبر InstaPay</span>
                  </button>
                </div>
              </div>

              {/* Trust Badges Bar */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-slate-100 text-xs text-slate-600">
                <div className="flex items-center gap-2 bg-slate-50 p-2.5 rounded-xl">
                  <Truck className="w-4 h-4 text-blue-700 shrink-0" />
                  <span>شحن سريع لجميع المحافظات</span>
                </div>
                <div className="flex items-center gap-2 bg-slate-50 p-2.5 rounded-xl">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>طبعة أصلية معتمدة 100%</span>
                </div>
                <div className="flex items-center gap-2 bg-slate-50 p-2.5 rounded-xl">
                  <RotateCcw className="w-4 h-4 text-purple-600 shrink-0" />
                  <span>دفع InstaPay وتأكيد واتساب</span>
                </div>
              </div>

            </div>

          </div>
        </div>

        {/* Detailed Tabs: Specifications, Full Description, Reviews */}
        <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 shadow-xs p-4 sm:p-8 lg:p-10 mb-8 sm:mb-12">
          {/* Tab Navigation */}
          <div className="-mx-4 px-4 sm:mx-0 sm:px-0 flex items-center gap-2 sm:gap-3 border-b border-slate-200 pb-3 sm:pb-4 mb-6 sm:mb-8 overflow-x-auto scrollbar-none">
            <button
              type="button"
              onClick={() => setActiveTab('description')}
              className={`px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 ${
                activeTab === 'description'
                  ? 'bg-blue-900 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              نبذة مفصلة عن الكتاب
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('specifications')}
              className={`px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 ${
                activeTab === 'specifications'
                  ? 'bg-blue-900 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              مواصفات وبيانات الطبعة
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('reviews')}
              className={`px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 ${
                activeTab === 'reviews'
                  ? 'bg-blue-900 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              تقييمات وآراء القراء ({book.reviewsCount})
            </button>
          </div>

          {/* Tab 1: Description */}
          {activeTab === 'description' && (
            <div className="space-y-4 max-w-4xl text-slate-700 leading-loose text-xs sm:text-base animate-fade-in">
              <h3 className="font-bold text-base sm:text-lg text-slate-900 mb-2">عن محتوى الكتاب:</h3>
              <p>{book.description}</p>
              <p>
                تمت مراجعة هذه النسخة بعناية فائقة لضمان دقة الطباعة وتوافقها مع أعلى معايير النشر العربية. يعتبر هذا الكتاب إضافة قيّمة لمكتبتك الخاصة سواء كنت باحثاً، طالباً، أو قارئاً شغوفاً بالمعرفة.
              </p>
              <div className="pt-4">
                <InstaPayBox compact={true} />
              </div>
            </div>
          )}

          {/* Tab 2: Specifications Table */}
          {activeTab === 'specifications' && (
            <div className="max-w-2xl animate-fade-in">
              <div className="overflow-hidden rounded-2xl border border-slate-200 divide-y divide-slate-100 text-xs sm:text-sm">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 sm:gap-0 p-3 sm:p-3.5 bg-slate-50">
                  <span className="font-bold text-slate-600">المؤلف:</span>
                  <span className="text-slate-900 font-semibold break-words">{book.specifications.author}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 sm:gap-0 p-3 sm:p-3.5 bg-white">
                  <span className="font-bold text-slate-600">دار النشر:</span>
                  <span className="text-slate-900 font-semibold break-words">{book.specifications.publisher}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 sm:gap-0 p-3 sm:p-3.5 bg-slate-50">
                  <span className="font-bold text-slate-600">عدد الصفحات:</span>
                  <span className="text-slate-900 font-semibold font-mono">{book.specifications.pages} صفحة</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 sm:gap-0 p-3 sm:p-3.5 bg-white">
                  <span className="font-bold text-slate-600">اللغة:</span>
                  <span className="text-slate-900 font-semibold">{book.specifications.language}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 sm:gap-0 p-3 sm:p-3.5 bg-slate-50">
                  <span className="font-bold text-slate-600">سنة النشر:</span>
                  <span className="text-slate-900 font-semibold font-mono">{book.specifications.publishYear}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 sm:gap-0 p-3 sm:p-3.5 bg-white">
                  <span className="font-bold text-slate-600">نوع الغلاف:</span>
                  <span className="text-slate-900 font-semibold">{book.specifications.coverType}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 sm:gap-0 p-3 sm:p-3.5 bg-slate-50">
                  <span className="font-bold text-slate-600">الرقم الدولي (ISBN):</span>
                  <span className="text-slate-900 font-mono font-semibold break-all" dir="ltr">{book.specifications.isbn}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 sm:gap-0 p-3 sm:p-3.5 bg-white">
                  <span className="font-bold text-slate-600">رقم الطبعة:</span>
                  <span className="text-slate-900 font-semibold">{book.specifications.edition}</span>
                </div>
              </div>
            </div>
          )}

          {/* Tab 3: Customer Reviews */}
          {activeTab === 'reviews' && (
            <div className="space-y-6 max-w-3xl animate-fade-in">
              <div className="flex items-center gap-3 sm:gap-4 p-4 sm:p-5 rounded-2xl bg-amber-50/70 border border-amber-200">
                <div className="text-2xl sm:text-4xl font-black text-amber-600 font-mono">
                  {book.rating}
                </div>
                <div>
                  <StarRating rating={book.rating} size="md" />
                  <p className="text-[11px] sm:text-xs text-amber-900 mt-1">
                    متوسط تقييم القراء بناءً على {book.reviewsCount} مراجعة موثوقة
                  </p>
                </div>
              </div>

              {/* Add Review Box (Authenticated vs Guest) */}
              <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200">
                <h4 className="font-bold text-sm text-slate-900 mb-3">
                  أضف تقييمك ورأيك حول هذا المنتج
                </h4>
                {isAuthenticated ? (
                  <form onSubmit={handleReviewSubmit} className="space-y-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-600 font-medium">تقييمك:</span>
                      <div className="flex items-center gap-1" dir="ltr">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setNewReviewRating(star)}
                            className="p-1 text-amber-400 hover:scale-110 transition-transform"
                          >
                            <Star
                              className={`w-5 h-5 ${
                                star <= newReviewRating
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'text-slate-300'
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>

                    <textarea
                      rows={3}
                      value={newReviewText}
                      onChange={(e) => setNewReviewText(e.target.value)}
                      placeholder="شاركنا رأيك في جودة المنتج، سرعة التوصيل، أو فائدته..."
                      className="w-full p-3 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-800 bg-slate-50/50 focus:bg-white focus:border-[#2d126b] focus:outline-none"
                    />

                    <button
                      type="submit"
                      disabled={isSubmittingReview}
                      className="py-2.5 px-5 rounded-xl bg-[#2d126b] hover:bg-[#3f169f] text-white font-bold text-xs shadow-sm transition-all flex items-center gap-2"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{isSubmittingReview ? 'جاري النشر...' : 'نشر التقييم'}</span>
                    </button>
                  </form>
                ) : (
                  <div className="p-4 rounded-xl bg-purple-50/60 border border-purple-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold text-[#2d126b]">
                        تسجيل الدخول مطلوب لإضافة تقييم
                      </p>
                      <p className="text-[11px] text-purple-900/80 mt-0.5">
                        فقط المستخدمون المسجلون يمكنهم تقييم المنتجات ومشاركة تجاربهم
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate(`/login?redirect=${encodeURIComponent(window.location.pathname)}`)}
                      className="py-2 px-4 rounded-xl bg-[#2d126b] hover:bg-[#3f169f] text-white font-bold text-xs shrink-0 transition-colors"
                    >
                      تسجيل الدخول الآن
                    </button>
                  </div>
                )}
              </div>

              {/* Sample Reviews */}
              <div className="space-y-3 sm:space-y-4">
                {reviewsList.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-3.5 sm:p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1.5 sm:space-y-2"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-800">{rev.name}</span>
                      <StarRating rating={rev.rating} showNumber={false} size="sm" />
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600">
                      {rev.comment}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Related Books */}
        {relatedBooks.length > 0 && (
          <div className="space-y-5 sm:space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="text-lg sm:text-2xl font-black text-slate-900">
                كتب ذات صلة قد تهمك
              </h3>
              <Link
                to={`/books?category=${book.categoryId}`}
                className="text-xs sm:text-sm font-bold text-blue-900 hover:text-blue-700"
              >
                تصفح المزيد في {book.categoryName} ←
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
              {relatedBooks.map((relBook) => (
                <BookCard key={relBook.id} book={relBook} />
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
