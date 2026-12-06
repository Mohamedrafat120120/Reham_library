import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Star, ArrowLeft } from 'lucide-react';
import { BookCard } from '../common/BookCard';
import { bookService } from '../../services/bookService';
import { LoadingSpinner } from '../common/LoadingSpinner';

export const FeaturedBooks = ({ onQuickView }) => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    async function loadFeatured() {
      setLoading(true);
      try {
        const data = await bookService.getFeaturedBooks(8);
        setBooks(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadFeatured();
  }, []);

  const filterTabs = [
    { id: 'all', name: 'الكل' },
    { id: 'programming', name: 'البرمجة' },
    { id: 'novels', name: 'الروايات' },
    { id: 'self_development', name: 'تطوير الذات' },
    { id: 'religious', name: 'كتب إسلامية' }
  ];

  const displayedBooks = activeTab === 'all'
    ? books
    : books.filter((b) => b.categoryId === activeTab);

  return (
    <section className="py-16 sm:py-20 bg-white border-y border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#e4007f] bg-pink-50 border border-pink-100/80 px-3 py-1 rounded-full">
              <Star className="w-3.5 h-3.5 fill-[#ff4ca5] text-[#ff4ca5]" />
              <span>مختارات قسم الكتب والتعليم</span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900">
              الكتب والمناهج التعليمية المميزة
            </h2>
            <p className="text-sm text-slate-500 max-w-xl">
              أفضل المراجع المدرسية، كتب اللغات، وروايات الموسم التي حازت على أعلى التقييمات.
            </p>
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 md:pb-0 scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-0">
            {filterTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-[#2d126b] text-white shadow-md shadow-[#2d126b]/15'
                    : 'bg-slate-100 hover:bg-slate-200/70 text-slate-600'
                }`}
              >
                {tab.name}
              </button>
            ))}
          </div>
        </div>

        {/* Books Grid */}
        {loading ? (
          <LoadingSpinner text="جاري تحميل الكتب..." />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
            {displayedBooks.map((book) => (
              <BookCard key={book.id} book={book} onQuickView={onQuickView} />
            ))}
          </div>
        )}

        {/* Bottom Catalog Link */}
        <div className="mt-12 text-center">
          <Link
            to="/books?category=books_educational"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-slate-100 hover:bg-purple-50 hover:text-[#2d126b] text-slate-800 font-bold text-sm transition-all"
          >
            <span>استكشف المزيد في قسم الكتب والمناهج</span>
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </div>

      </div>
    </section>
  );
};
