import express from 'express';
import healthRoutes from './healthRoutes.js';
import authRoutes from '../../modules/auth/auth.routes.js';
import adminAuthRoutes from '../../modules/auth/adminAuth.routes.js';
import adminInvitationRoutes from '../../modules/admin-invitations/adminInvitation.routes.js';
import categoryRoutes from '../../modules/categories/category.routes.js';
import adminCategoryRoutes from '../../modules/categories/adminCategory.routes.js';
import productRoutes from '../../modules/products/product.routes.js';
import adminProductRoutes from '../../modules/products/adminProduct.routes.js';
import cartRoutes from '../../modules/carts/cart.routes.js';
import wishlistRoutes from '../../modules/wishlists/wishlist.routes.js';
import orderRoutes from '../../modules/orders/order.routes.js';
import adminOrderRoutes from '../../modules/orders/adminOrder.routes.js';
import adminCouponRoutes from '../../modules/coupons/adminCoupon.routes.js';
import reviewRoutes from '../../modules/reviews/review.routes.js';
import adminReviewRoutes from '../../modules/reviews/adminReview.routes.js';
import storeSettingRoutes from '../../modules/store-settings/storeSetting.routes.js';
import adminStoreSettingRoutes from '../../modules/store-settings/adminStoreSetting.routes.js';
import adminCustomerRoutes from '../../modules/users/adminCustomer.routes.js';

const router = express.Router();

// Mount Health Check endpoint at /api/v1/health
router.use('/health', healthRoutes);

// Mount Customer Authentication at /api/v1/auth
router.use('/auth', authRoutes);

// Mount Admin Authentication at both /api/v1/auth/admin and /api/v1/admin/auth for frontend flexibility
router.use('/auth/admin', adminAuthRoutes);
router.use('/admin/auth', adminAuthRoutes);

// Mount Admin Invitations Management (Super Admin) at /api/v1/admin/invitations
router.use('/admin/invitations', adminInvitationRoutes);

// Mount Categories APIs
router.use('/categories', categoryRoutes);
router.use('/admin/categories', adminCategoryRoutes);

// Mount Products APIs (with /books alias for Storefront compatibility)
router.use('/products', productRoutes);
router.use('/books', productRoutes);
router.use('/admin/products', adminProductRoutes);

// Mount Customer Shopping Cart & Wishlist APIs
router.use('/cart', cartRoutes);
router.use('/wishlist', wishlistRoutes);

// Mount Customer & Admin Orders APIs
router.use('/orders', orderRoutes);
router.use('/admin/orders', adminOrderRoutes);

// Mount Admin Coupons & Promotions APIs
router.use('/admin/coupons', adminCouponRoutes);

// Mount Customer & Admin Reviews APIs
router.use('/reviews', reviewRoutes);
router.use('/admin/reviews', adminReviewRoutes);

// Mount Public & Admin Store Settings APIs
router.use('/store/settings', storeSettingRoutes);
router.use('/admin/settings', adminStoreSettingRoutes);

// Mount Admin Customers Directory API
router.use('/admin/customers', adminCustomerRoutes);

// Base root endpoint for /api/v1
router.get('/', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Welcome to Reham Bookstore Unified API v1',
    documentation: '/api/v1/docs',
    endpoints: {
      health: '/api/v1/health',
      customerAuth: '/api/v1/auth',
      adminAuth: '/api/v1/auth/admin',
      adminInvitations: '/api/v1/admin/invitations',
      categories: '/api/v1/categories',
      adminCategories: '/api/v1/admin/categories',
      products: '/api/v1/products',
      books: '/api/v1/books',
      adminProducts: '/api/v1/admin/products',
      cart: '/api/v1/cart',
      wishlist: '/api/v1/wishlist',
      orders: '/api/v1/orders',
      adminOrders: '/api/v1/admin/orders',
      adminCoupons: '/api/v1/admin/coupons',
      reviews: '/api/v1/reviews',
      adminReviews: '/api/v1/admin/reviews',
      storeSettings: '/api/v1/store/settings',
      adminSettings: '/api/v1/admin/settings',
      adminCustomers: '/api/v1/admin/customers'
    }
  });
});

export default router;
