import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Flame, ArrowLeft } from 'lucide-react';
import { BookCard } from '../common/BookCard';
import { bookService } from '../../services/bookService';
import { LoadingSpinner } from '../common/LoadingSpinner';

export const BestSellersSection = ({ onQuickView }) => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadBestSellers() {
      setLoading(true);
      try {
        const data = await bookService.getBestSellers(6);
        setBooks(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadBestSellers();
  }, []);

  return (
    <section className="py-16 sm:py-20 bg-gradient-to-b from-slate-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex items-end justify-between gap-4 mb-8">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-700 bg-rose-100/70 px-3 py-1 rounded-full">
              <Flame className="w-3.5 h-3.5 text-rose-600" />
              <span>الأكثر طلباً ومبيعاً</span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900">
              الكتب الأكثر مبيعاً هذا الشهر
            </h2>
            <p className="text-sm text-slate-500">
              العناوين الأكثر شعبية وطلباً بين قرائنا الكرام.
            </p>
          </div>

          <Link
            to="/books?sort=bestseller"
            className="hidden sm:inline-flex items-center gap-1.5 text-sm font-bold text-blue-900 hover:text-blue-700 group"
          >
            <span>عرض كل الأكثر مبيعاً</span>
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Books Row / Grid */}
        {loading ? (
          <LoadingSpinner text="جاري تحميل الأكثر مبيعاً..." />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4 lg:gap-5">
            {books.map((book) => (
              <BookCard key={book.id} book={book} onQuickView={onQuickView} />
            ))}
          </div>
        )}

      </div>
    </section>
  );
};
