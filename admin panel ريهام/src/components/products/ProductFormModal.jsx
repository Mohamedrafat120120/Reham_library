import React, { useState, useEffect } from 'react';
import { X, Image as ImageIcon, Sparkles } from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';

export function ProductFormModal({ isOpen, onClose, productToEdit = null }) {
  const { categories, addProduct, updateProduct } = useAdmin();

  const isEdit = Boolean(productToEdit);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    images: [''],
    price: '',
    discountPrice: '',
    categoryId: '',
    subcategory: '',
    stockQuantity: '',
    sku: '',
    status: 'active'
  });

  const [errors, setErrors] = useState({});

  // Reset or Populate Form Data
  useEffect(() => {
    if (productToEdit) {
      setFormData({
        name: productToEdit.name || '',
        description: productToEdit.description || '',
        images: productToEdit.images && productToEdit.images.length > 0 ? productToEdit.images : [''],
        price: productToEdit.price !== undefined ? productToEdit.price.toString() : '',
        discountPrice: productToEdit.discountPrice ? productToEdit.discountPrice.toString() : '',
        categoryId: productToEdit.categoryId || (categories[0]?.id || ''),
        subcategory: productToEdit.subcategory || '',
        stockQuantity: productToEdit.stockQuantity !== undefined ? productToEdit.stockQuantity.toString() : '',
        sku: productToEdit.sku || '',
        status: productToEdit.status || 'active'
      });
    } else {
      setFormData({
        name: '',
        description: '',
        images: ['https://images.unsplash.com/photo-1585336261026-77884d436a5a?auto=format&fit=crop&w=600&q=80'],
        price: '',
        discountPrice: '',
        categoryId: categories[0]?.id || 'pens_writing',
        subcategory: categories[0]?.subcategories?.[0] || '',
        stockQuantity: '10',
        sku: `RHM-${Math.floor(100 + Math.random() * 900)}`,
        status: 'active'
      });
    }
    setErrors({});
  }, [productToEdit, isOpen, categories]);

  // Find currently selected category to display its subcategories
  const currentCategory = categories.find((c) => c.id === formData.categoryId);

  const handleCategoryChange = (e) => {
    const newCatId = e.target.value;
    const catObj = categories.find((c) => c.id === newCatId);
    setFormData((prev) => ({
      ...prev,
      categoryId: newCatId,
      subcategory: catObj?.subcategories?.[0] || ''
    }));
  };

  const handleImageChange = (index, value) => {
    const updated = [...formData.images];
    updated[index] = value;
    setFormData({ ...formData, images: updated });
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'يرجى إدخال اسم المنتج';
    if (!formData.price || Number(formData.price) <= 0) newErrors.price = 'يرجى إدخال سعر صحيح أكبر من الصفر';
    if (formData.discountPrice && Number(formData.discountPrice) >= Number(formData.price)) {
      newErrors.discountPrice = 'سعر الخصم يجب أن يكون أقل من السعر الأساسي';
    }
    if (formData.stockQuantity === '' || Number(formData.stockQuantity) < 0) {
      newErrors.stockQuantity = 'يرجى تحديد كمية المخزون (0 أو أكثر)';
    }
    if (!formData.categoryId) newErrors.categoryId = 'يرجى اختيار القسم';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const matchedCategory = categories.find((c) => c.id === formData.categoryId);
    const submissionData = {
      ...formData,
      categoryName: matchedCategory?.name || 'عام',
      price: Number(formData.price),
      discountPrice: formData.discountPrice ? Number(formData.discountPrice) : null,
      stockQuantity: Number(formData.stockQuantity),
      images: formData.images.filter((img) => img && img.trim() !== '')
    };

    if (submissionData.images.length === 0) {
      submissionData.images = ["https://images.unsplash.com/photo-1585336261026-77884d436a5a?auto=format&fit=crop&w=600&q=80"];
    }

    if (isEdit) {
      updateProduct(productToEdit.id, submissionData);
    } else {
      addProduct(submissionData);
    }

    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/40 backdrop-blur-2xs overflow-y-auto">
      <div 
        className="bg-white rounded-xl shadow-xl border border-gray-200 max-w-2xl w-full my-8 overflow-hidden animate-in fade-in zoom-in-95 duration-150"
        dir="rtl"
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/70">
          <div>
            <h2 className="text-base font-bold text-gray-900">
              {isEdit ? 'تعديل بيانات المنتج' : 'إضافة منتج جديد'}
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              {isEdit ? 'تعديل تفاصيل وأسعار ومخزون المنتج المحدد' : 'أدخل تفاصيل ومواصفات المنتج لإضافته للمتجر'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-700 p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* Product Name */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              اسم المنتج <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="مثال: طقم أقلام جاف شنايدر ألماني (10 أقلام)"
              className={`w-full px-3.5 py-2 text-sm rounded-lg border bg-white focus:outline-none focus:ring-2 transition-all ${
                errors.name
                  ? 'border-rose-300 focus:ring-rose-200 focus:border-rose-500'
                  : 'border-gray-300 focus:ring-indigo-100 focus:border-indigo-600'
              }`}
            />
            {errors.name && <p className="text-xs text-rose-600 mt-1">{errors.name}</p>}
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              وصف المنتج
            </label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="اكتب وصفاً مختصراً ومفيداً لمواصفات المنتج واستخداماته..."
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-600 transition-all resize-none"
            />
          </div>

          {/* Category & Subcategory */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                القسم الرئيسي <span className="text-rose-500">*</span>
              </label>
              <select
                value={formData.categoryId}
                onChange={handleCategoryChange}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-600 transition-all"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name} ({cat.nameEn})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                القسم الفرعي
              </label>
              <select
                value={formData.subcategory}
                onChange={(e) => setFormData({ ...formData, subcategory: e.target.value })}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-600 transition-all"
              >
                <option value="">-- اختياري --</option>
                {currentCategory?.subcategories?.map((sub, idx) => (
                  <option key={idx} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Prices & Stock */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Price */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                السعر الأساسي (ج.م) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min="0"
                step="any"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                placeholder="مثال: 95"
                className={`w-full px-3.5 py-2 text-sm rounded-lg border bg-white focus:outline-none focus:ring-2 transition-all ${
                  errors.price
                    ? 'border-rose-300 focus:ring-rose-200 focus:border-rose-500'
                    : 'border-gray-300 focus:ring-indigo-100 focus:border-indigo-600'
                }`}
              />
              {errors.price && <p className="text-xs text-rose-600 mt-1">{errors.price}</p>}
            </div>

            {/* Discount Price */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                سعر الخصم / التخفيض (ج.م)
              </label>
              <input
                type="number"
                min="0"
                step="any"
                value={formData.discountPrice}
                onChange={(e) => setFormData({ ...formData, discountPrice: e.target.value })}
                placeholder="اختياري (مثال: 85)"
                className={`w-full px-3.5 py-2 text-sm rounded-lg border bg-white focus:outline-none focus:ring-2 transition-all ${
                  errors.discountPrice
                    ? 'border-rose-300 focus:ring-rose-200 focus:border-rose-500'
                    : 'border-gray-300 focus:ring-indigo-100 focus:border-indigo-600'
                }`}
              />
              {errors.discountPrice && <p className="text-xs text-rose-600 mt-1">{errors.discountPrice}</p>}
            </div>

            {/* Stock Quantity */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                كمية المخزون <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min="0"
                value={formData.stockQuantity}
                onChange={(e) => setFormData({ ...formData, stockQuantity: e.target.value })}
                placeholder="مثال: 25"
                className={`w-full px-3.5 py-2 text-sm rounded-lg border bg-white focus:outline-none focus:ring-2 transition-all ${
                  errors.stockQuantity
                    ? 'border-rose-300 focus:ring-rose-200 focus:border-rose-500'
                    : 'border-gray-300 focus:ring-indigo-100 focus:border-indigo-600'
                }`}
              />
              {errors.stockQuantity && <p className="text-xs text-rose-600 mt-1">{errors.stockQuantity}</p>}
            </div>
          </div>

          {/* SKU & Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                رمز المنتج التخزيني (SKU)
              </label>
              <input
                type="text"
                value={formData.sku}
                onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                placeholder="مثال: RHM-PEN-001"
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-600 transition-all font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                حالة المنتج <span className="text-rose-500">*</span>
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-600 transition-all"
              >
                <option value="active">نشط (معروض للبيع)</option>
                <option value="draft">مسودة (غير ظاهر للعملاء)</option>
                <option value="out_of_stock">نفد من المخزن</option>
              </select>
            </div>
          </div>

          {/* Product Image URL with Live Preview */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              رابط صورة المنتج
            </label>
            <div className="flex gap-3 items-center">
              <input
                type="url"
                value={formData.images[0] || ''}
                onChange={(e) => handleImageChange(0, e.target.value)}
                placeholder="https://images.unsplash.com/..."
                className="flex-1 px-3.5 py-2 text-sm rounded-lg border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-600 transition-all text-left"
                dir="ltr"
              />
              {formData.images[0] && (
                <div className="w-10 h-10 rounded-lg border border-gray-200 overflow-hidden shrink-0 bg-gray-50">
                  <img
                    src={formData.images[0]}
                    alt="معاينة"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = 'https://images.unsplash.com/photo-1585336261026-77884d436a5a?auto=format&fit=crop&w=150&q=80';
                    }}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Modal Actions */}
          <div className="pt-4 border-t border-gray-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs transition-colors"
            >
              {isEdit ? 'حفظ التعديلات' : 'إضافة المنتج'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
