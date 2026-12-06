import React, { useState, useMemo } from 'react';
import { 
  Plus, 
  Search, 
  Edit3, 
  Trash2, 
  FolderTree, 
  Layers, 
  Package, 
  X 
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { Header } from '../components/common/Header';
import { CategoryFormModal } from '../components/categories/CategoryFormModal';
import { ConfirmModal } from '../components/common/ConfirmModal';

export function CategoriesPage({ onOpenSidebar }) {
  const { categories, products, deleteCategory } = useAdmin();

  const [searchTerm, setSearchTerm] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [categoryToEdit, setCategoryToEdit] = useState(null);
  const [categoryToDelete, setCategoryToDelete] = useState(null);

  // Compute products count per category
  const productCountMap = useMemo(() => {
    const map = {};
    products.forEach((p) => {
      const catId = p.categoryId;
      map[catId] = (map[catId] || 0) + 1;
    });
    return map;
  }, [products]);

  // Filter categories by search
  const filteredCategories = useMemo(() => {
    return categories.filter((cat) => {
      const q = searchTerm.toLowerCase();
      return (
        (cat.name && cat.name.toLowerCase().includes(q)) ||
        (cat.nameEn && cat.nameEn.toLowerCase().includes(q)) ||
        (cat.description && cat.description.toLowerCase().includes(q)) ||
        (cat.subcategories && cat.subcategories.some((s) => s.toLowerCase().includes(q)))
      );
    });
  }, [categories, searchTerm]);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header
        title="إدارة الأقسام والتصنيفات"
        subtitle={`الأقسام الرئيسية والفرعية لمتجر ريهام (${categories.length} أقسام)`}
        onOpenSidebar={onOpenSidebar}
        action={
          <button
            onClick={() => {
              setCategoryToEdit(null);
              setIsFormOpen(true);
            }}
            className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة قسم جديد</span>
          </button>
        }
      />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
        {/* Search Bar */}
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative w-full sm:w-96">
            <Search className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="بحث في الأقسام بالعربية أو الإنجليزية أو الأقسام الفرعية..."
              className="w-full pr-9 pl-8 py-2 text-sm rounded-lg border border-gray-200 bg-gray-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-600 transition-all"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-0.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="text-xs text-gray-500 font-medium">
            عرض {filteredCategories.length} من أصل {categories.length} قسم
          </div>
        </div>

        {/* Categories Grid */}
        {filteredCategories.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center text-gray-500">
            <FolderTree className="w-10 h-10 text-gray-300 mx-auto mb-2" />
            <p className="text-sm font-medium">لا توجد أقسام مطابقة للبحث.</p>
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="text-xs text-indigo-600 font-semibold hover:underline mt-2 inline-block"
              >
                مسح كلمة البحث
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredCategories.map((cat, index) => {
              const productCount = productCountMap[cat.id] || 0;
              const subcatCount = cat.subcategories?.length || 0;

              return (
                <div
                  key={cat.id || index}
                  className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs hover:border-gray-300 transition-all flex flex-col justify-between"
                >
                  <div>
                    {/* Top row: Image thumbnail, Title, and Actions */}
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        <div className="w-14 h-14 rounded-lg bg-gray-50 border border-gray-200 overflow-hidden shrink-0">
                          <img
                            src={cat.image || 'https://images.unsplash.com/photo-1585336261026-77884d436a5a?auto=format&fit=crop&w=200&q=80'}
                            alt={cat.name}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.target.src = 'https://images.unsplash.com/photo-1585336261026-77884d436a5a?auto=format&fit=crop&w=200&q=80';
                            }}
                          />
                        </div>

                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-mono text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">
                              #{index + 1}
                            </span>
                            <h3 className="font-bold text-gray-900 text-base leading-tight">
                              {cat.name}
                            </h3>
                          </div>
                          <span className="text-xs text-gray-500 font-medium block mt-0.5" dir="ltr">
                            {cat.nameEn}
                          </span>
                        </div>
                      </div>

                      {/* Edit & Delete Action Buttons */}
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => {
                            setCategoryToEdit(cat);
                            setIsFormOpen(true);
                          }}
                          className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                          title="تعديل القسم والأقسام الفرعية"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => setCategoryToDelete(cat)}
                          className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          title="حذف القسم"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Description */}
                    {cat.description && (
                      <p className="text-xs text-gray-600 mt-3 line-clamp-2 leading-relaxed">
                        {cat.description}
                      </p>
                    )}

                    {/* Subcategories Tags */}
                    <div className="mt-4 pt-3 border-t border-gray-100">
                      <div className="flex items-center justify-between text-xs text-gray-400 mb-2">
                        <span className="font-semibold">الأقسام الفرعية:</span>
                        <span>{subcatCount} فرعي</span>
                      </div>

                      <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                        {cat.subcategories && cat.subcategories.length > 0 ? (
                          cat.subcategories.map((sub, sIdx) => (
                            <span
                              key={sIdx}
                              className="text-xs px-2.5 py-1 bg-gray-50 text-gray-700 rounded-md border border-gray-200"
                            >
                              {sub}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-gray-400 italic">
                            لا توجد تصنيفات فرعية مسجلة
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Card Bottom Meta */}
                  <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
                    <span className="text-gray-500 flex items-center gap-1.5">
                      <Package className="w-3.5 h-3.5 text-gray-400" />
                      <span>{productCount} منتج مرتبط</span>
                    </span>

                    <button
                      onClick={() => {
                        setCategoryToEdit(cat);
                        setIsFormOpen(true);
                      }}
                      className="text-indigo-600 hover:text-indigo-800 font-semibold"
                    >
                      إدارة التصنيفات الفرعية ←
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Add / Edit Category Modal */}
      <CategoryFormModal
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setCategoryToEdit(null);
        }}
        categoryToEdit={categoryToEdit}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(categoryToDelete)}
        onClose={() => setCategoryToDelete(null)}
        onConfirm={() => {
          if (categoryToDelete) {
            deleteCategory(categoryToDelete.id);
          }
        }}
        title="تأكيد حذف القسم"
        message={`هل أنت متأكد من حذف القسم "${categoryToDelete?.name}"؟`}
        confirmText="حذف القسم"
      />
    </div>
  );
}
