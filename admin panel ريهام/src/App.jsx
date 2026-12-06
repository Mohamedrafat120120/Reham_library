import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AdminAuthProvider } from './context/AdminAuthContext';
import { AdminProvider } from './context/AdminContext';
import { Sidebar } from './components/common/Sidebar';
import { ToastContainer } from './components/common/Toast';
import { AdminProtectedRoute } from './components/auth/AdminProtectedRoute';
import { AdminGuestRoute } from './components/auth/AdminGuestRoute';

import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminRegisterPage } from './pages/AdminRegisterPage';
import { DashboardOverview } from './pages/DashboardOverview';
import { ProductsPage } from './pages/ProductsPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { OrdersPage } from './pages/OrdersPage';
import { CustomersPage } from './pages/CustomersPage';
import { CouponsPage } from './pages/CouponsPage';
import { ReviewsPage } from './pages/ReviewsPage';
import { SettingsPage } from './pages/SettingsPage';

export function App() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <AdminAuthProvider>
      <AdminProvider>
        <BrowserRouter>
          <Routes>
            {/* Guest Admin Authentication Routes */}
            <Route
              path="/admin/login"
              element={
                <AdminGuestRoute>
                  <AdminLoginPage />
                </AdminGuestRoute>
              }
            />
            <Route
              path="/admin/register"
              element={
                <AdminGuestRoute>
                  <AdminRegisterPage />
                </AdminGuestRoute>
              }
            />
            {/* Aliases for login / register */}
            <Route path="/login" element={<Navigate to="/admin/login" replace />} />
            <Route path="/register" element={<Navigate to="/admin/register" replace />} />

            {/* Protected Admin Dashboard Layout & Routes */}
            <Route
              path="/*"
              element={
                <AdminProtectedRoute>
                  <div className="min-h-screen bg-gray-50 flex" dir="rtl">
                    {/* Professional Sidebar */}
                    <Sidebar
                      isOpen={isSidebarOpen}
                      onClose={() => setIsSidebarOpen(false)}
                    />

                    {/* Main App Container */}
                    <div className="flex-1 lg:mr-64 flex flex-col min-h-screen">
                      <Routes>
                        <Route
                          path="/admin/dashboard"
                          element={
                            <DashboardOverview
                              onOpenSidebar={() => setIsSidebarOpen(true)}
                            />
                          }
                        />
                        <Route
                          path="/admin/products"
                          element={
                            <ProductsPage
                              onOpenSidebar={() => setIsSidebarOpen(true)}
                            />
                          }
                        />
                        <Route
                          path="/admin/categories"
                          element={
                            <CategoriesPage
                              onOpenSidebar={() => setIsSidebarOpen(true)}
                            />
                          }
                        />
                        <Route
                          path="/admin/orders"
                          element={
                            <OrdersPage
                              onOpenSidebar={() => setIsSidebarOpen(true)}
                            />
                          }
                        />
                        <Route
                          path="/admin/customers"
                          element={
                            <CustomersPage
                              onOpenSidebar={() => setIsSidebarOpen(true)}
                            />
                          }
                        />
                        <Route
                          path="/admin/coupons"
                          element={
                            <CouponsPage
                              onOpenSidebar={() => setIsSidebarOpen(true)}
                            />
                          }
                        />
                        <Route
                          path="/admin/reviews"
                          element={
                            <ReviewsPage
                              onOpenSidebar={() => setIsSidebarOpen(true)}
                            />
                          }
                        />
                        <Route
                          path="/admin/settings"
                          element={
                            <SettingsPage
                              onOpenSidebar={() => setIsSidebarOpen(true)}
                            />
                          }
                        />

                        {/* Top-level aliases without /admin prefix */}
                        <Route path="/" element={<Navigate to="/admin/dashboard" replace />} />
                        <Route path="/dashboard" element={<Navigate to="/admin/dashboard" replace />} />
                        <Route path="/products" element={<Navigate to="/admin/products" replace />} />
                        <Route path="/categories" element={<Navigate to="/admin/categories" replace />} />
                        <Route path="/orders" element={<Navigate to="/admin/orders" replace />} />
                        <Route path="/customers" element={<Navigate to="/admin/customers" replace />} />
                        <Route path="/coupons" element={<Navigate to="/admin/coupons" replace />} />
                        <Route path="/reviews" element={<Navigate to="/admin/reviews" replace />} />
                        <Route path="/settings" element={<Navigate to="/admin/settings" replace />} />

                        {/* Catch-all fallback */}
                        <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
                      </Routes>
                    </div>
                  </div>
                </AdminProtectedRoute>
              }
            />
          </Routes>

          {/* Toast Notifications */}
          <ToastContainer />
        </BrowserRouter>
      </AdminProvider>
    </AdminAuthProvider>
  );
}

export default App;
