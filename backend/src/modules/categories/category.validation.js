import { isValidUrlOrPath, isInteger } from '../../utils/validators.js';

export const validateCreateCategory = (body = {}) => {
  const { name, nameEn, code, slug, image, group } = body;

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    return 'اسم القسم بالعربية مطلوب ويجب ألا يقل عن حرفين / Arabic category name is required (min 2 chars).';
  }
  if (name.trim().length > 100) {
    return 'اسم القسم بالعربية يجب ألا يتجاوز 100 حرف / Arabic category name cannot exceed 100 characters.';
  }

  if (!nameEn || typeof nameEn !== 'string' || nameEn.trim().length < 2) {
    return 'اسم القسم بالإنجليزية مطلوب ويجب ألا يقل عن حرفين / English category name is required (min 2 chars).';
  }
  if (nameEn.trim().length > 100) {
    return 'اسم القسم بالإنجليزية يجب ألا يتجاوز 100 حرف / English category name cannot exceed 100 characters.';
  }

  if (code && (typeof code !== 'string' || !/^[a-z0-9_]+$/.test(code.trim().toLowerCase()))) {
    return 'كود القسم يجب أن يحتوي على أحرف وأرقام وشرطة سفلية فقط (snake_case) / Category code must be snake_case alphanumeric.';
  }

  if (slug && (typeof slug !== 'string' || !/^[a-z0-9-]+$/.test(slug.trim().toLowerCase()))) {
    return 'الاسم اللطيف (Slug) يجب أن يحتوي على أحرف وأرقام وشرطة فقط (kebab-case) / Category slug must be kebab-case alphanumeric.';
  }

  if (image && !isValidUrlOrPath(image)) {
    return 'رابط صورة القسم غير صالح / Category image must be a valid URL or path.';
  }

  if (group && !['school_office', 'art_paper', 'services_books', 'seasonal_parties'].includes(group)) {
    return 'المجموعة غير صالحة / Invalid category group.';
  }

  return null;
};

export const validateUpdateCategory = (body = {}) => {
  const { name, nameEn, code, slug, image, group } = body;

  if (name !== undefined && (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 100)) {
    return 'اسم القسم بالعربية يجب أن يكون بين 2 و 100 حرف / Arabic category name must be between 2 and 100 chars.';
  }

  if (nameEn !== undefined && (typeof nameEn !== 'string' || nameEn.trim().length < 2 || nameEn.trim().length > 100)) {
    return 'اسم القسم بالإنجليزية يجب أن يكون بين 2 و 100 حرف / English category name must be between 2 and 100 chars.';
  }

  if (code !== undefined && !/^[a-z0-9_]+$/.test(String(code).trim().toLowerCase())) {
    return 'كود القسم يجب أن يكون snake_case / Category code must be snake_case alphanumeric.';
  }

  if (slug !== undefined && !/^[a-z0-9-]+$/.test(String(slug).trim().toLowerCase())) {
    return 'الاسم اللطيف (Slug) يجب أن يكون kebab-case / Category slug must be kebab-case alphanumeric.';
  }

  if (image !== undefined && image !== '' && !isValidUrlOrPath(image)) {
    return 'رابط صورة القسم غير صالح / Category image must be a valid URL or path.';
  }

  if (group !== undefined && !['school_office', 'art_paper', 'services_books', 'seasonal_parties'].includes(group)) {
    return 'المجموعة غير صالحة / Invalid category group.';
  }

  return null;
};
