import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, Image as ImageIcon } from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';

export function CategoryFormModal({ isOpen, onClose, categoryToEdit = null }) {
  const { addCategory, updateCategory } = useAdmin();

  const isEdit = Boolean(categoryToEdit);

  const [formData, setFormData] = useState({
    name: '',
    nameEn: '',
    description: '',
    image: '',
    subcategories: []
  });

  const [newSubcatInput, setNewSubcatInput] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (categoryToEdit) {
      setFormData({
        name: categoryToEdit.name || '',
        nameEn: categoryToEdit.nameEn || '',
        description: categoryToEdit.description || '',
        image: categoryToEdit.image || '',
        subcategories: Array.isArray(categoryToEdit.subcategories) ? [...categoryToEdit.subcategories] : []
      });
    } else {
      setFormData({
        name: '',
        nameEn: '',
        description: '',
        image: 'https://images.unsplash.com/photo-1585336261026-77884d436a5a?auto=format&fit=crop&w=600&q=80',
        subcategories: []
      });
    }
    setNewSubcatInput('');
    setErrors({});
  }, [categoryToEdit, isOpen]);

  const handleAddSubcategory = () => {
    const trimmed = newSubcatInput.trim();
    if (!trimmed) return;
    if (formData.subcategories.includes(trimmed)) {
      setErrors((prev) => ({ ...prev, subcat: 'هذا القسم الفرعي مضاف بالفعل' }));
      return;
    }
    setFormData((prev) => ({
      ...prev,
      subcategories: [...prev.subcategories, trimmed]
    }));
    setNewSubcatInput('');
    setErrors((prev) => ({ ...prev, subcat: null }));
  };

  const handleRemoveSubcategory = (index) => {
    setFormData((prev) => ({
      ...prev,
      subcategories: prev.subcategories.filter((_, i) => i !== index)
    }));
  };

  const validate = () => {
    const errs = {};
    if (!formData.name.trim()) errs.name = 'يرجى إدخال اسم القسم بالعربية';
    if (!formData.nameEn.trim()) errs.nameEn = 'يرجى إدخال اسم القسم بالإنجليزية';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    if (isEdit) {
      updateCategory(categoryToEdit.id, formData);
    } else {
      addCategory({
        ...formData,
        slug: formData.nameEn.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
      });
    }
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/40 backdrop-blur-2xs overflow-y-auto">
      <div 
        className="bg-white rounded-xl shadow-xl border border-gray-200 max-w-xl w-full my-8 overflow-hidden animate-in fade-in zoom-in-95 duration-150"
        dir="rtl"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/70">
          <div>
            <h2 className="text-base font-bold text-gray-900">
              {isEdit ? 'تعديل القسم' : 'إضافة قسم جديد'}
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              {isEdit ? 'تعديل مسميات وصور وأقسام القسم الفرعية' : 'أدخل بيانات القسم الجديد وتصنيفاته الفرعية'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-700 p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* Category Name Arabic */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              اسم القسم بالعربية <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="مثال: أدوات ومستلزمات مدرسية"
              className={`w-full px-3.5 py-2 text-sm rounded-lg border bg-white focus:outline-none focus:ring-2 transition-all ${
                errors.name
                  ? 'border-rose-300 focus:ring-rose-200 focus:border-rose-500'
                  : 'border-gray-300 focus:ring-indigo-100 focus:border-indigo-600'
              }`}
            />
            {errors.name && <p className="text-xs text-rose-600 mt-1">{errors.name}</p>}
          </div>

          {/* Category Name English */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              اسم القسم بالإنجليزية <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={formData.nameEn}
              onChange={(e) => setFormData({ ...formData, nameEn: e.target.value })}
              placeholder="e.g. School Supplies"
              className={`w-full px-3.5 py-2 text-sm rounded-lg border bg-white focus:outline-none focus:ring-2 transition-all text-left ${
                errors.nameEn
                  ? 'border-rose-300 focus:ring-rose-200 focus:border-rose-500'
                  : 'border-gray-300 focus:ring-indigo-100 focus:border-indigo-600'
              }`}
              dir="ltr"
            />
            {errors.nameEn && <p className="text-xs text-rose-600 mt-1">{errors.nameEn}</p>}
          </div>

          {/* Category Image URL */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              رابط صورة القسم
            </label>
            <div className="flex gap-3 items-center">
              <input
                type="url"
                value={formData.image}
                onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                placeholder="https://images.unsplash.com/..."
                className="flex-1 px-3.5 py-2 text-sm rounded-lg border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-600 transition-all text-left"
                dir="ltr"
              />
              {formData.image && (
                <div className="w-10 h-10 rounded-lg border border-gray-200 overflow-hidden shrink-0 bg-gray-50">
                  <img
                    src={formData.image}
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

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              الوصف
            </label>
            <textarea
              rows={2}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="وصف مختصر لمحتويات القسم وما يقدمه للعملاء..."
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-600 transition-all resize-none"
            />
          </div>

          {/* Subcategories Management */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              إدارة الأقسام الفرعية (Subcategories)
            </label>
            
            {/* Input to add subcategory */}
            <div className="flex gap-2">
              <input
                type="text"
                value={newSubcatInput}
                onChange={(e) => setNewSubcatInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSubcategory();
                  }
                }}
                placeholder="اكتب اسم قسم فرعي واضغط إضافة..."
                className="flex-1 px-3.5 py-2 text-sm rounded-lg border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-600 transition-all"
              />
              <button
                type="button"
                onClick={handleAddSubcategory}
                className="flex items-center gap-1 px-3.5 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors border border-indigo-200"
              >
                <Plus className="w-4 h-4" />
                <span>إضافة</span>
              </button>
            </div>
            {errors.subcat && <p className="text-xs text-rose-600 mt-1">{errors.subcat}</p>}

            {/* Subcategories Chips */}
            <div className="mt-3 flex flex-wrap gap-2">
              {formData.subcategories.length === 0 ? (
                <span className="text-xs text-gray-400 italic">
                  لم يتم إضافة أقسام فرعية بعد.
                </span>
              ) : (
                formData.subcategories.map((subcat, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-3 py-1 bg-gray-100 text-gray-800 text-xs font-medium rounded-md border border-gray-200"
                  >
                    <span>{subcat}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSubcategory(idx)}
                      className="text-gray-400 hover:text-rose-600 p-0.5 rounded-sm transition-colors"
                      title="حذف"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))
              )}
            </div>
          </div>

          {/* Footer Actions */}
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
              {isEdit ? 'حفظ التعديلات' : 'إضافة القسم'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
