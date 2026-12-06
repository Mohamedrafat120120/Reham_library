import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { ShieldCheck, ExternalLink } from 'lucide-react';
import { LanguageProvider } from './contexts/LanguageContext';
import { ToastProvider } from './contexts/ToastContext';
import { AuthProvider } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import { WishlistProvider } from './contexts/WishlistContext';

import { AnnouncementBar } from './components/layout/AnnouncementBar';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { MobileNav } from './components/layout/MobileNav';
import { AuthPromptModal } from './components/auth/AuthPromptModal';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { GuestOnlyRoute } from './components/auth/GuestOnlyRoute';

// Core Pages
import { HomePage } from './pages/HomePage';
import { CategoriesPage } from './pages/CategoriesPage';
import { BooksPage } from './pages/BooksPage';
import { BookDetailsPage } from './pages/BookDetailsPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderSuccessPage } from './pages/OrderSuccessPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { NotFoundPage } from './pages/NotFoundPage';

// Authentication & Protected User Pages
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { ProfilePage } from './pages/ProfilePage';
import { MyOrdersPage } from './pages/MyOrdersPage';

// Helper component to scroll window to top on route change
function ScrollToTop() {
  const { pathname, search } = useLocation();

  useEffect(() => {
    // If there is no hash anchor, scroll to top
    if (!window.location.hash) {
      window.scrollTo(0, 0);
    }
  }, [pathname, search]);

  return null;
}

export function App() {
  return (
    <LanguageProvider>
      <ToastProvider>
        <AuthProvider>
          <CartProvider>
            <WishlistProvider>
              <BrowserRouter>
                <ScrollToTop />
                <AuthPromptModal />
                <div className="flex flex-col min-h-screen">
                  {/* Top Bar & Navbar */}
                  <AnnouncementBar />
                  <Navbar />

                  {/* Main Content Pages */}
                  <main className="flex-grow pb-16 lg:pb-0">
                    <Routes>
                      {/* Public Storefront Routes */}
                      <Route path="/" element={<HomePage />} />
                      <Route path="/categories" element={<CategoriesPage />} />
                      <Route path="/category/:categoryId" element={<BooksPage />} />
                      <Route path="/books" element={<BooksPage />} />
                      <Route path="/book/:id" element={<BookDetailsPage />} />
                      <Route path="/about" element={<AboutPage />} />
                      <Route path="/contact" element={<ContactPage />} />

                      {/* Guest-Only Authentication Routes (Redirect to storefront if logged in) */}
                      <Route
                        path="/login"
                        element={
                          <GuestOnlyRoute>
                            <LoginPage />
                          </GuestOnlyRoute>
                        }
                      />
                      <Route
                        path="/register"
                        element={
                          <GuestOnlyRoute>
                            <RegisterPage />
                          </GuestOnlyRoute>
                        }
                      />
                      <Route
                        path="/forgot-password"
                        element={
                          <GuestOnlyRoute>
                            <ForgotPasswordPage />
                          </GuestOnlyRoute>
                        }
                      />

                      {/* Protected Routes (Authenticated Users Only) */}
                      <Route
                        path="/cart"
                        element={
                          <ProtectedRoute>
                            <CartPage />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/checkout"
                        element={
                          <ProtectedRoute>
                            <CheckoutPage />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/profile"
                        element={
                          <ProtectedRoute>
                            <ProfilePage />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/my-orders"
                        element={
                          <ProtectedRoute>
                            <MyOrdersPage />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/orders"
                        element={
                          <ProtectedRoute>
                            <MyOrdersPage />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/order-success/:orderId"
                        element={
                          <ProtectedRoute>
                            <OrderSuccessPage />
                          </ProtectedRoute>
                        }
                      />

                      {/* Admin Portal Redirect Route - Admin is completely separated on port 5174 */}
                      <Route
                        path="/admin/*"
                        element={
                          <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center" dir="rtl">
                            <div className="w-16 h-16 rounded-2xl bg-indigo-50 border border-indigo-200 text-indigo-600 flex items-center justify-center mb-4">
                              <ShieldCheck className="w-8 h-8" />
                            </div>
                            <h2 className="text-xl font-bold text-slate-900 mb-2">بوابة الإدارة المستقلة لمتجر ريهام</h2>
                            <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto mb-5 leading-relaxed">
                              لوحة التحكم الإدارية مفصولة أمنياً عن واجهة المتجر وتعمل عبر البوابة الإدارية المخصصة.
                            </p>
                            <a
                              href="http://localhost:5174/admin/login"
                              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-colors"
                            >
                              <span>الانتقال إلى بوابة دخول المسؤول (Port 5174)</span>
                              <ExternalLink className="w-4 h-4" />
                            </a>
                          </div>
                        }
                      />

                      {/* Fallback 404 Route */}
                      <Route path="*" element={<NotFoundPage />} />
                    </Routes>
                  </main>

                  {/* Footer & Mobile Bottom Navigation */}
                  <Footer />
                  <MobileNav />
                </div>
              </BrowserRouter>
            </WishlistProvider>
          </CartProvider>
        </AuthProvider>
      </ToastProvider>
    </LanguageProvider>
  );
}

export default App;
