import React from 'react';
import { X, Edit3, Tag, PackageCheck, AlertCircle, Layers } from 'lucide-react';

export function ProductDetailsModal({ isOpen, onClose, product, onEdit }) {
  if (!isOpen || !product) return null;

  const isLowStock = Number(product.stockQuantity) <= 5;
  const isOutOfStock = Number(product.stockQuantity) === 0 || product.status === 'out_of_stock';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/40 backdrop-blur-2xs">
      <div 
        className="bg-white rounded-xl shadow-xl border border-gray-200 max-w-xl w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150"
        dir="rtl"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/70">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-gray-900">تفاصيل المنتج</h2>
            {product.sku && (
              <span className="text-xs font-mono bg-gray-100 text-gray-600 px-2 py-0.5 rounded-md border border-gray-200">
                {product.sku}
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-700 p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Top section: Image & Main details */}
          <div className="flex flex-col sm:flex-row gap-5 items-start">
            <div className="w-full sm:w-40 h-40 rounded-lg overflow-hidden border border-gray-200 bg-gray-50 shrink-0">
              <img
                src={product.images?.[0] || product.image || 'https://images.unsplash.com/photo-1585336261026-77884d436a5a?auto=format&fit=crop&w=400&q=80'}
                alt={product.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.src = 'https://images.unsplash.com/photo-1585336261026-77884d436a5a?auto=format&fit=crop&w=400&q=80';
                }}
              />
            </div>

            <div className="flex-1 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs px-2.5 py-1 rounded-full font-medium bg-indigo-50 text-indigo-700 border border-indigo-100">
                  {product.categoryName || 'القسم العام'}
                </span>
                {product.subcategory && (
                  <span className="text-xs px-2.5 py-1 rounded-full font-medium bg-gray-100 text-gray-600">
                    {product.subcategory}
                  </span>
                )}
                {product.status === 'active' ? (
                  <span className="text-xs px-2.5 py-0.5 rounded-full font-medium bg-emerald-50 text-emerald-700 border border-emerald-100">
                    نشط
                  </span>
                ) : product.status === 'draft' ? (
                  <span className="text-xs px-2.5 py-0.5 rounded-full font-medium bg-gray-100 text-gray-600">
                    مسودة
                  </span>
                ) : (
                  <span className="text-xs px-2.5 py-0.5 rounded-full font-medium bg-rose-50 text-rose-700 border border-rose-100">
                    نفد من المخزن
                  </span>
                )}
              </div>

              <h3 className="text-lg font-bold text-gray-900 leading-snug">
                {product.name}
              </h3>

              {/* Price row */}
              <div className="flex items-baseline gap-3 pt-1">
                {product.discountPrice ? (
                  <>
                    <span className="text-xl font-bold text-indigo-600">
                      {product.discountPrice} ج.م
                    </span>
                    <span className="text-sm text-gray-400 line-through">
                      {product.price} ج.م
                    </span>
                    <span className="text-xs bg-rose-50 text-rose-600 font-medium px-2 py-0.5 rounded-md">
                      خصم {Math.round(((product.price - product.discountPrice) / product.price) * 100)}%
                    </span>
                  </>
                ) : (
                  <span className="text-xl font-bold text-gray-900">
                    {product.price} ج.م
                  </span>
                )}
              </div>

              {/* Stock info */}
              <div className="flex items-center gap-2 pt-1 text-sm">
                <span className="text-gray-500">المخزون الحالي:</span>
                <span className={`font-semibold ${isOutOfStock ? 'text-rose-600' : isLowStock ? 'text-amber-600' : 'text-gray-900'}`}>
                  {product.stockQuantity} قطعة
                </span>
                {isLowStock && !isOutOfStock && (
                  <span className="text-xs bg-amber-50 text-amber-700 px-2 py-0.5 rounded-md flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    مخزون منخفض
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="pt-3 border-t border-gray-100">
            <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
              الوصف والمواصفات
            </h4>
            <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line bg-gray-50 p-3.5 rounded-lg border border-gray-100">
              {product.description || 'لا يوجد وصف متاح لهذا المنتج حالياً.'}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 bg-gray-50/70 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
          >
            إغلاق
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onEdit(product);
            }}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs transition-colors"
          >
            <Edit3 className="w-4 h-4" />
            <span>تعديل المنتج</span>
          </button>
        </div>
      </div>
    </div>
  );
}
