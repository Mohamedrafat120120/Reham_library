import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowLeft } from 'lucide-react';
import { BookCard } from '../common/BookCard';
import { bookService } from '../../services/bookService';
import { LoadingSpinner } from '../common/LoadingSpinner';

export const NewArrivalsSection = ({ onQuickView }) => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadNewArrivals() {
      setLoading(true);
      try {
        const data = await bookService.getNewArrivals(6);
        setBooks(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadNewArrivals();
  }, []);

  return (
    <section className="py-16 sm:py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex items-end justify-between gap-4 mb-8">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-100/70 px-3 py-1 rounded-full">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>إصدارات حديثة</span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900">
              وصل حديثاً إلى المكتبة
            </h2>
            <p className="text-sm text-slate-500">
              أحدث الإصدارات لعام 2025/2026 والمطبوعات الجديدة التي وصلت رفوفنا مؤخراً.
            </p>
          </div>

          <Link
            to="/books?sort=newest"
            className="hidden sm:inline-flex items-center gap-1.5 text-sm font-bold text-blue-900 hover:text-blue-700 group"
          >
            <span>عرض كل الجديد</span>
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Books Grid */}
        {loading ? (
          <LoadingSpinner text="جاري تحميل الإصدارات الحديثة..." />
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
