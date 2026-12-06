import React, { useState } from 'react';
import { HeroSection } from '../components/home/HeroSection';
import { CategoriesSection } from '../components/home/CategoriesSection';
import { FeaturedBooks } from '../components/home/FeaturedBooks';
import { BestSellersSection } from '../components/home/BestSellersSection';
import { NewArrivalsSection } from '../components/home/NewArrivalsSection';
import { SpecialOfferBanner } from '../components/home/SpecialOfferBanner';
import { WhyChooseUs } from '../components/home/WhyChooseUs';
import { CallToActionSection } from '../components/home/CallToActionSection';
import { Modal } from '../components/common/Modal';
import { StarRating } from '../components/common/StarRating';
import { QuantitySelector } from '../components/common/QuantitySelector';
import { formatPrice, calculateDiscount } from '../utils/formatters';
import { useCart } from '../contexts/CartContext';
import { Link } from 'react-router-dom';
import { ShoppingBag, ArrowLeft, Check, BookOpen } from 'lucide-react';

export const HomePage = () => {
  const [quickViewBook, setQuickViewBook] = useState(null);
  const [quickViewQty, setQuickViewQty] = useState(1);
  const { addToCart, isInCart } = useCart();

  const handleOpenQuickView = (book) => {
    setQuickViewBook(book);
    setQuickViewQty(1);
  };

  const handleCloseQuickView = () => {
    setQuickViewBook(null);
  };

  const handleQuickAdd = () => {
    if (quickViewBook) {
      addToCart(quickViewBook, quickViewQty);
      handleCloseQuickView();
    }
  };

  return (
    <div className="space-y-0">
      {/* 1. Hero Section */}
      <HeroSection />

      {/* 2. Categories Grid */}
      <CategoriesSection />

      {/* 3. Featured Books with Tabs */}
      <FeaturedBooks onQuickView={handleOpenQuickView} />

      {/* 4. Special Promo Offer Banner */}
      <SpecialOfferBanner />

      {/* 5. Best Sellers Section */}
      <BestSellersSection onQuickView={handleOpenQuickView} />

      {/* 6. New Arrivals Section */}
      <NewArrivalsSection onQuickView={handleOpenQuickView} />

      {/* 7. Why Choose Us */}
      <WhyChooseUs />

      {/* 8. Call To Action Banner */}
      <CallToActionSection />

      {/* Quick View Modal */}
      {quickViewBook && (
        <Modal
          isOpen={!!quickViewBook}
          onClose={handleCloseQuickView}
          title="نظرة سريعة على الكتاب"
          maxWidth="max-w-2xl"
        >
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-6 items-start">
            {/* Cover */}
            <div className="sm:col-span-5 aspect-[3/4] max-w-[200px] sm:max-w-none mx-auto w-full rounded-2xl overflow-hidden bg-slate-100 shadow-md">
              <img
                src={quickViewBook.cover}
                alt={quickViewBook.title}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Details */}
            <div className="sm:col-span-7 space-y-3 sm:space-y-4">
              <div className="space-y-1">
                <span className="text-[11px] sm:text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full">
                  {quickViewBook.categoryName}
                </span>
                <h3 className="text-base sm:text-lg font-black text-slate-900 leading-snug pt-1">
                  {quickViewBook.title}
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  المؤلف: <span className="text-slate-700">{quickViewBook.author}</span>
                </p>
                <div className="pt-0.5">
                  <StarRating rating={quickViewBook.rating} reviewsCount={quickViewBook.reviewsCount} />
                </div>
              </div>

              {/* Price */}
              <div className="flex items-baseline gap-2 pt-2 border-t border-slate-100">
                <span className="text-xl sm:text-2xl font-black text-slate-900 font-mono">
                  {formatPrice(quickViewBook.price)}
                </span>
                {quickViewBook.oldPrice && quickViewBook.oldPrice > quickViewBook.price && (
                  <span className="text-xs sm:text-sm text-slate-400 line-through font-mono">
                    {formatPrice(quickViewBook.oldPrice)}
                  </span>
                )}
              </div>

              {/* Description */}
              <p className="text-xs sm:text-sm text-slate-600 line-clamp-2 sm:line-clamp-3 leading-relaxed">
                {quickViewBook.description}
              </p>

              {/* Quantity and Add */}
              <div className="space-y-2.5 sm:space-y-3 pt-2">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold text-slate-700">الكمية:</span>
                  <QuantitySelector
                    quantity={quickViewQty}
                    max={quickViewBook.stock || 20}
                    onChange={setQuickViewQty}
                  />
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleQuickAdd}
                    className="flex-1 flex items-center justify-center gap-1.5 sm:gap-2 py-2.5 sm:py-3 rounded-xl bg-gradient-to-r from-[#2d126b] to-[#3f169f] hover:from-[#3f169f] hover:to-[#e4007f] text-white font-bold text-xs sm:text-sm shadow-md shadow-purple-950/20 transition-all active:scale-95 cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4 shrink-0" />
                    <span>إضافة إلى السلة ({formatPrice(quickViewBook.price * quickViewQty)})</span>
                  </button>

                  <Link
                    to={`/book/${quickViewBook.id}`}
                    onClick={handleCloseQuickView}
                    className="p-2.5 sm:p-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors shrink-0"
                    title="تفاصيل كاملة"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
