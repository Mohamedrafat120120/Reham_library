import React, { useState, useMemo } from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  Eye, 
  Edit3, 
  Trash2, 
  AlertTriangle,
  Package,
  X
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { Header } from '../components/common/Header';
import { ProductFormModal } from '../components/products/ProductFormModal';
import { ProductDetailsModal } from '../components/products/ProductDetailsModal';
import { ConfirmModal } from '../components/common/ConfirmModal';

export function ProductsPage({ onOpenSidebar }) {
  const { products, categories, deleteProduct } = useAdmin();

  // Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');

  // Modal States
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [productToEdit, setProductToEdit] = useState(null);
  const [productToView, setProductToView] = useState(null);
  const [productToDelete, setProductToDelete] = useState(null);

  // Filtered Products
  const filteredProducts = useMemo(() => {
    return products.filter((item) => {
      // Search query filter (matches name, SKU, description)
      const matchesSearch =
        searchTerm.trim() === '' ||
        (item.name && item.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (item.sku && item.sku.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (item.description && item.description.toLowerCase().includes(searchTerm.toLowerCase()));

      // Category filter
      const matchesCategory =
        selectedCategory === 'all' || item.categoryId === selectedCategory;

      // Status filter
      let matchesStatus = true;
      if (selectedStatus === 'active') {
        matchesStatus = item.status === 'active';
      } else if (selectedStatus === 'draft') {
        matchesStatus = item.status === 'draft';
      } else if (selectedStatus === 'low_stock') {
        matchesStatus = Number(item.stockQuantity) <= 5 && Number(item.stockQuantity) > 0;
      } else if (selectedStatus === 'out_of_stock') {
        matchesStatus = Number(item.stockQuantity) === 0 || item.status === 'out_of_stock';
      }

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [products, searchTerm, selectedCategory, selectedStatus]);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header
        title="إدارة المنتجات"
        subtitle={`عرض وتعديل ومراقبة المنتجات (${products.length} منتج مسجل)`}
        onOpenSidebar={onOpenSidebar}
        action={
          <button
            onClick={() => {
              setProductToEdit(null);
              setIsFormOpen(true);
            }}
            className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة منتج جديد</span>
          </button>
        }
      />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-5">
        {/* Filter and Search Bar */}
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs flex flex-col sm:flex-row gap-3 items-center justify-between">
          {/* Search Box */}
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="بحث باسم المنتج، الكود SKU..."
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

          {/* Filters: Category & Status */}
          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            {/* Category Dropdown */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 text-xs font-medium rounded-lg border border-gray-200 bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-600 transition-all flex-1 sm:flex-initial"
            >
              <option value="all">جميع الأقسام ({categories.length})</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>

            {/* Status Dropdown */}
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="px-3 py-2 text-xs font-medium rounded-lg border border-gray-200 bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-600 transition-all flex-1 sm:flex-initial"
            >
              <option value="all">كل الحالات</option>
              <option value="active">المنتجات النشطة</option>
              <option value="low_stock">مخزون منخفض (5 أو أقل)</option>
              <option value="out_of_stock">نفد من المخزن</option>
              <option value="draft">مسودات</option>
            </select>
          </div>
        </div>

        {/* Products Table */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-right admin-table">
              <thead>
                <tr>
                  <th style={{ width: '60px' }}>الصورة</th>
                  <th>اسم المنتج</th>
                  <th>القسم</th>
                  <th>السعر</th>
                  <th>المخزون</th>
                  <th>الحالة</th>
                  <th className="text-center" style={{ width: '130px' }}>الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredProducts.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-gray-500">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <Package className="w-8 h-8 text-gray-300" />
                        <p className="text-sm font-medium">لا توجد منتجات تطابق البحث أو الفلتر المحدد.</p>
                        {(searchTerm || selectedCategory !== 'all' || selectedStatus !== 'all') && (
                          <button
                            onClick={() => {
                              setSearchTerm('');
                              setSelectedCategory('all');
                              setSelectedStatus('all');
                            }}
                            className="text-xs text-indigo-600 font-semibold hover:underline mt-1"
                          >
                            إعادة ضبط خيارات الفلتر
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredProducts.map((product) => {
                    const isLowStock = Number(product.stockQuantity) <= 5 && Number(product.stockQuantity) > 0;
                    const isOut = Number(product.stockQuantity) === 0 || product.status === 'out_of_stock';

                    return (
                      <tr key={product.id} className="hover:bg-gray-50/80 transition-colors">
                        {/* Thumbnail */}
                        <td>
                          <div className="w-12 h-12 rounded-lg bg-gray-50 border border-gray-200 overflow-hidden shrink-0">
                            <img
                              src={product.images?.[0] || product.image || 'https://images.unsplash.com/photo-1585336261026-77884d436a5a?auto=format&fit=crop&w=150&q=80'}
                              alt={product.name}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                e.target.src = 'https://images.unsplash.com/photo-1585336261026-77884d436a5a?auto=format&fit=crop&w=150&q=80';
                              }}
                            />
                          </div>
                        </td>

                        {/* Name & SKU */}
                        <td>
                          <div className="font-semibold text-gray-900 leading-snug line-clamp-1">
                            {product.name}
                          </div>
                          {product.sku && (
                            <span className="text-[11px] font-mono text-gray-400 block mt-0.5">
                              {product.sku}
                            </span>
                          )}
                        </td>

                        {/* Category */}
                        <td>
                          <span className="text-xs font-medium text-gray-700 bg-gray-100 px-2.5 py-1 rounded-md inline-block">
                            {product.categoryName || 'عام'}
                          </span>
                        </td>

                        {/* Price */}
                        <td>
                          {product.discountPrice ? (
                            <div>
                              <span className="font-bold text-indigo-600">
                                {product.discountPrice} ج.م
                              </span>
                              <span className="text-xs text-gray-400 line-through block">
                                {product.price} ج.م
                              </span>
                            </div>
                          ) : (
                            <span className="font-bold text-gray-900">
                              {product.price} ج.م
                            </span>
                          )}
                        </td>

                        {/* Stock */}
                        <td>
                          <div className="flex items-center gap-1.5">
                            <span className={`font-semibold ${isOut ? 'text-rose-600' : isLowStock ? 'text-amber-600' : 'text-gray-800'}`}>
                              {product.stockQuantity}
                            </span>
                            {isLowStock && (
                              <span className="text-[10px] bg-amber-50 text-amber-700 px-1.5 py-0.5 rounded-sm border border-amber-200">
                                منخفض
                              </span>
                            )}
                            {isOut && (
                              <span className="text-[10px] bg-rose-50 text-rose-700 px-1.5 py-0.5 rounded-sm border border-rose-200">
                                نفد
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Status */}
                        <td>
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                              product.status === 'active'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                                : product.status === 'draft'
                                ? 'bg-gray-100 text-gray-600'
                                : 'bg-rose-50 text-rose-700 border border-rose-100'
                            }`}
                          >
                            {product.status === 'active'
                              ? 'نشط'
                              : product.status === 'draft'
                              ? 'مسودة'
                              : 'نفد من المخزن'}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="text-center">
                          <div className="flex items-center justify-center gap-1">
                            {/* View */}
                            <button
                              onClick={() => setProductToView(product)}
                              className="p-1.5 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"
                              title="عرض التفاصيل"
                            >
                              <Eye className="w-4 h-4" />
                            </button>

                            {/* Edit */}
                            <button
                              onClick={() => {
                                setProductToEdit(product);
                                setIsFormOpen(true);
                              }}
                              className="p-1.5 text-gray-500 hover:text-amber-600 hover:bg-amber-50 rounded-md transition-colors"
                              title="تعديل المنتج"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>

                            {/* Delete */}
                            <button
                              onClick={() => setProductToDelete(product)}
                              className="p-1.5 text-gray-500 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors"
                              title="حذف المنتج"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Add / Edit Product Modal */}
      <ProductFormModal
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setProductToEdit(null);
        }}
        productToEdit={productToEdit}
      />

      {/* View Product Details Modal */}
      <ProductDetailsModal
        isOpen={Boolean(productToView)}
        onClose={() => setProductToView(null)}
        product={productToView}
        onEdit={(prod) => {
          setProductToEdit(prod);
          setIsFormOpen(true);
        }}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(productToDelete)}
        onClose={() => setProductToDelete(null)}
        onConfirm={() => {
          if (productToDelete) {
            deleteProduct(productToDelete.id);
          }
        }}
        title="تأكيد حذف المنتج"
        message={`هل أنت متأكد من رغبتك في حذف المنتج "${productToDelete?.name}"؟ لن يمكنك استرجاعه بعد الحذف.`}
        confirmText="حذف المنتج"
      />
    </div>
  );
}
