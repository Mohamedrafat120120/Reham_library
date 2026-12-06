import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Heart, Eye, Check, Star, BookOpen } from 'lucide-react';
import { formatPrice, calculateDiscount } from '../../utils/formatters';
import { useCart } from '../../contexts/CartContext';
import { useWishlist } from '../../contexts/WishlistContext';

/**
 * Category styling map for stationery and bookstore categories
 */
const getCategoryBadgeStyle = (categoryId) => {
  switch (categoryId) {
    case 'programming':
      return {
        pill: 'bg-purple-50 text-purple-700 border-purple-200/70',
        dot: 'bg-purple-500'
      };
    case 'novels':
    case 'literature':
      return {
        pill: 'bg-rose-50 text-rose-700 border-rose-200/70',
        dot: 'bg-rose-500'
      };
    case 'self_development':
      return {
        pill: 'bg-blue-50 text-blue-700 border-blue-200/70',
        dot: 'bg-blue-500'
      };
    case 'religious':
      return {
        pill: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
        dot: 'bg-emerald-500'
      };
    case 'languages':
      return {
        pill: 'bg-teal-50 text-teal-700 border-teal-200/70',
        dot: 'bg-teal-500'
      };
    case 'kids':
      return {
        pill: 'bg-amber-50 text-amber-800 border-amber-200/70',
        dot: 'bg-amber-500'
      };
    case 'pens_writing':
      return {
        pill: 'bg-indigo-50 text-indigo-700 border-indigo-200/70',
        dot: 'bg-indigo-500'
      };
    case 'notebooks_paper':
      return {
        pill: 'bg-pink-50 text-[#e4007f] border-pink-200/70',
        dot: 'bg-[#e4007f]'
      };
    case 'school_supplies':
    case 'curricula':
      return {
        pill: 'bg-sky-50 text-sky-700 border-sky-200/70',
        dot: 'bg-sky-500'
      };
    default:
      return {
        pill: 'bg-purple-50/90 text-[#2d126b] border-purple-200/70',
        dot: 'bg-[#2d126b]'
      };
  }
};

/**
 * Dynamic badge gradient based on label content
 */
const getBadgeStyle = (badgeText = '') => {
  if (badgeText.includes('طلب') || badgeText.includes('مبيعاً') || badgeText.includes('شعبية')) {
    return 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-amber-500/25';
  }
  if (badgeText.includes('جديد') || badgeText.includes('2026') || badgeText.includes('إصدار')) {
    return 'bg-gradient-to-r from-[#2d126b] to-[#5720c9] text-white shadow-indigo-900/25';
  }
  if (badgeText.includes('تقييم') || badgeText.includes('رواية') || badgeText.includes('مميز')) {
    return 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-purple-500/25';
  }
  return 'bg-slate-900/85 text-white backdrop-blur-md shadow-slate-900/20';
};

export const BookCard = ({ book, onQuickView }) => {
  const { addToCart, isInCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const [imgError, setImgError] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);

  const discount = calculateDiscount(book.oldPrice, book.price);
  const inCart = isInCart(book.id);
  const isWished = isInWishlist(book.id);
  const categoryStyle = getCategoryBadgeStyle(book.categoryId);

  // Avoid duplicate badge if badge is identical to discount text
  const isDuplicateBadge = book.badge && (
    book.badge.includes('خصم') && discount > 0
  );

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(book, 1);
  };

  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(book);
  };

  const handleQuickView = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (onQuickView) onQuickView(book);
  };

  return (
    <div className="group relative flex flex-col h-full bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 hover:border-purple-300/80 shadow-[0_2px_12px_-4px_rgba(45,18,107,0.06)] hover:shadow-xl hover:shadow-[#2d126b]/12 hover:-translate-y-1.5 transition-all duration-300 ease-out overflow-hidden">
      
      {/* Top Border Ambient Brand Glow on Hover */}
      <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#2d126b] via-[#834eec] to-[#e4007f] opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20 pointer-events-none" />

      {/* Product Image Showcase */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-gradient-to-b from-slate-100/90 via-slate-50 to-slate-100/80 border-b border-slate-100/80">
        <Link 
          to={`/book/${book.id}`} 
          className="block w-full h-full relative"
          aria-label={book.title}
        >
          {imgError ? (
            /* Elegant Fallback for missing/offline images */
            <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-gradient-to-br from-purple-50 via-pink-50/50 to-amber-50/50">
              <div className="w-12 h-12 rounded-2xl bg-white/90 shadow-xs border border-purple-100 flex items-center justify-center text-[#2d126b] mb-2 group-hover:scale-110 transition-transform">
                <BookOpen className="w-6 h-6 stroke-[1.75]" />
              </div>
              <span className="text-[11px] font-bold text-slate-700 line-clamp-2 px-2">
                {book.title}
              </span>
              <span className="text-[10px] text-purple-700/80 font-medium mt-1">
                {book.categoryName}
              </span>
            </div>
          ) : (
            <>
              {/* Skeleton placeholder while loading image */}
              {!imgLoaded && (
                <div className="absolute inset-0 bg-slate-200/60 animate-pulse" />
              )}
              <img
                src={book.cover}
                alt={book.title}
                loading="lazy"
                onLoad={() => setImgLoaded(true)}
                onError={() => setImgError(true)}
                className={`w-full h-full object-cover group-hover:scale-106 transition-transform duration-700 ease-out ${
                  imgLoaded ? 'opacity-100' : 'opacity-0'
                }`}
              />
            </>
          )}

          {/* Soft vignette overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/15 via-transparent to-black/10 pointer-events-none opacity-60 group-hover:opacity-40 transition-opacity" />
        </Link>

        {/* Floating Badges (Top Right in RTL) */}
        <div className="absolute top-2 right-2 sm:top-2.5 sm:right-2.5 flex flex-col items-end gap-1 z-10 pointer-events-none">
          {discount > 0 && (
            <span className="bg-gradient-to-r from-rose-500 to-[#e4007f] text-white text-[9.5px] sm:text-[11px] font-black px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full shadow-md shadow-rose-500/25 tracking-tight flex items-center gap-1">
              <span>خصم</span>
              <span>{discount}%</span>
            </span>
          )}
          {book.badge && !isDuplicateBadge && (
            <span className={`text-[8.5px] sm:text-[10px] font-bold px-1.5 sm:px-2 py-0.5 rounded-full shadow-xs tracking-tight ${getBadgeStyle(book.badge)}`}>
              {book.badge}
            </span>
          )}
        </div>

        {/* Floating Wishlist Button (Top Left in RTL) */}
        <button
          type="button"
          onClick={handleWishlist}
          aria-label={isWished ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
          title={isWished ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
          className={`absolute top-2 left-2 sm:top-2.5 sm:left-2.5 w-7.5 h-7.5 sm:w-8.5 sm:h-8.5 rounded-full flex items-center justify-center backdrop-blur-md transition-all duration-300 z-10 shadow-xs border cursor-pointer ${
            isWished
              ? 'bg-rose-500 text-white border-rose-400 shadow-md shadow-rose-500/30 scale-105'
              : 'bg-white/85 text-slate-600 border-white/60 hover:text-rose-600 hover:bg-white hover:scale-110 active:scale-95'
          }`}
        >
          <Heart className={`w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform duration-200 ${isWished ? 'fill-white stroke-white scale-110' : ''}`} />
        </button>

        {/* Quick View Button (Desktop hover slide-up) */}
        <div className="absolute inset-x-3 bottom-3 hidden sm:flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0 z-10">
          {onQuickView ? (
            <button
              type="button"
              onClick={handleQuickView}
              className="w-full flex items-center justify-center gap-1.5 bg-white/95 hover:bg-white text-slate-800 hover:text-[#2d126b] text-xs font-bold py-2 px-3 rounded-xl shadow-lg shadow-black/10 backdrop-blur-md transition-all duration-200 border border-white active:scale-95 cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5 text-[#2d126b]" />
              <span>نظرة سريعة</span>
            </button>
          ) : (
            <Link
              to={`/book/${book.id}`}
              className="w-full flex items-center justify-center gap-1.5 bg-white/95 hover:bg-white text-slate-800 hover:text-[#2d126b] text-xs font-bold py-2 px-3 rounded-xl shadow-lg shadow-black/10 backdrop-blur-md transition-all duration-200 border border-white active:scale-95 text-center"
            >
              <Eye className="w-3.5 h-3.5 text-[#2d126b]" />
              <span>عرض التفاصيل</span>
            </Link>
          )}
        </div>
      </div>

      {/* Product Information Body */}
      <div className="p-2.5 sm:p-4 flex flex-col flex-grow justify-between gap-2 sm:gap-2.5">
        
        <div className="space-y-1 sm:space-y-1.5 min-w-0">
          {/* Header Row: Category Badge & Compact Star Rating */}
          <div className="flex items-center justify-between gap-1 text-xs">
            <span className={`inline-flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded-lg font-bold text-[9.5px] sm:text-[10.5px] border truncate max-w-[55%] ${categoryStyle.pill}`}>
              <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${categoryStyle.dot}`} />
              <span className="truncate">{book.categoryName}</span>
            </span>

            {/* Compact Gold Rating Badge */}
            <div className="flex items-center gap-0.5 sm:gap-1 bg-amber-50/90 border border-amber-200/60 px-1 sm:px-1.5 py-0.5 rounded-lg text-[10px] sm:text-[11px] font-bold text-amber-900 shrink-0 shadow-2xs">
              <Star className="w-2.5 h-2.5 sm:w-3 sm:h-3 fill-amber-400 text-amber-400" />
              <span>{Number(book.rating || 5).toFixed(1)}</span>
            </div>
          </div>

          {/* Product Title (Consistent 2-line height clamping for perfect grid alignment) */}
          <h3 className="font-bold text-slate-900 text-xs sm:text-sm leading-snug line-clamp-2 min-h-[2.2rem] sm:min-h-[2.6rem] group-hover:text-[#2d126b] transition-colors duration-200">
            <Link to={`/book/${book.id}`} title={book.title}>
              {book.title}
            </Link>
          </h3>

          {/* Author / Specs Subtitle */}
          <p className="text-[10px] sm:text-[11px] text-slate-400 font-medium line-clamp-1">
            {book.author}
          </p>

          {/* Consistent Stock Availability Slot */}
          <div className="min-h-[1.25rem] sm:min-h-[1.35rem] flex items-center">
            {book.stock !== undefined && book.stock <= 10 ? (
              <div className="flex items-center gap-1 text-[9.5px] sm:text-[10px] font-bold text-amber-700 bg-amber-50/80 border border-amber-200/60 px-1.5 sm:px-2 py-0.5 rounded-md w-fit">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                <span className="truncate">متبقي {book.stock} بالمخزن</span>
              </div>
            ) : (
              <div className="flex items-center gap-1 text-[9.5px] sm:text-[10px] font-medium text-emerald-600">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span className="truncate">متوفر للتسليم الفوري</span>
              </div>
            )}
          </div>
        </div>

        {/* Pricing & Add to Cart Footer */}
        <div className="pt-2 sm:pt-2.5 border-t border-slate-100 flex items-center justify-between gap-1 sm:gap-2">
          {/* Price Block */}
          <div className="flex flex-col min-w-0">
            <div className="flex items-baseline gap-0.5 sm:gap-1">
              <span className="text-sm sm:text-base md:text-lg font-black text-slate-900 font-sans tracking-tight">
                {book.price}
              </span>
              <span className="text-[10px] sm:text-[11px] font-bold text-[#2d126b]">
                ج.م
              </span>
            </div>

            {book.oldPrice && book.oldPrice > book.price ? (
              <div className="flex items-center gap-1 flex-wrap">
                <span className="text-[10px] sm:text-[11px] text-slate-400 line-through font-mono">
                  {book.oldPrice} ج.م
                </span>
                <span className="text-[9px] font-bold text-rose-600 bg-rose-50 px-1 py-0.2 rounded hidden md:inline">
                  وفر {book.oldPrice - book.price} ج.م
                </span>
              </div>
            ) : (
              <span className="text-[9.5px] sm:text-[10px] font-medium text-slate-400">
                شامل الضريبة
              </span>
            )}
          </div>

          {/* Add to Cart Button */}
          <button
            type="button"
            onClick={handleAddToCart}
            aria-label={`إضافة ${book.title} إلى السلة`}
            title={inCart ? 'المنتج مضاف للسلة' : 'أضف للسلة'}
            className={`group/btn relative flex items-center justify-center gap-1 px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-xl font-bold text-[11px] sm:text-xs transition-all duration-200 active:scale-95 shrink-0 cursor-pointer ${
              inCart
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-300 hover:bg-emerald-100 shadow-xs'
                : 'bg-gradient-to-r from-[#2d126b] to-[#3f169f] hover:from-[#3f169f] hover:to-[#e4007f] text-white shadow-sm shadow-purple-950/20 hover:shadow-md hover:shadow-purple-900/25 hover:-translate-y-0.5'
            }`}
          >
            {inCart ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[2.5]" />
                <span className="hidden sm:inline">في السلة</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5 transition-transform duration-200 group-hover/btn:scale-110" />
                <span className="hidden sm:inline">أضف للسلة</span>
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
};
