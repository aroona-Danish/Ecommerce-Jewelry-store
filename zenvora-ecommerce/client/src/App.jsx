import React from 'react';
import { Link, Navigate, Route, Routes } from 'react-router-dom';
import { ToastProvider } from './shared/context/ToastContext.jsx';
import { StoreProvider, useStore } from './shared/context/StoreContext.jsx';
import { ConfirmEmailBanner } from './shared/components/ConfirmEmailBanner.jsx';
import { ErrorBoundary } from './shared/components/ErrorBoundary.jsx';
import { WhatsAppContact } from './shared/components/WhatsAppContact.jsx';
import { ScrollToTop } from './shared/components/ScrollToTop.jsx';
import { StoreHeader } from './features/store/components/StoreHeader.jsx';
import { StoreFooter } from './features/store/components/StoreFooter.jsx';
import { CartDrawer } from './features/store/components/CartDrawer.jsx';
import { ProductQuickViewModal } from './features/catalog/components/ProductQuickViewModal.jsx';
import {
  AboutPage,
  AccountPage,
  CartPage,
  CategoryPage,
  CheckoutPage,
  HomePage,
  ProductPage,
  ShopPage,
  VerifyEmailPage,
  WishlistPage
} from './features/store/pages/index.js';
import { AdminPage } from './features/admin/pages/AdminPage.jsx';

function AppRoutes() {
  const { session, authLoading } = useStore();

  return (
    <>
      <ScrollToTop />
      <StoreHeader />
      <ConfirmEmailBanner />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/shop" element={<ShopPage />} />
        <Route path="/category/:name" element={<CategoryPage />} />
        <Route path="/product/:id" element={<ProductPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/wishlist" element={<WishlistPage />} />
        <Route path="/account" element={<AccountPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />
        <Route
          path="/checkout"
          element={
            authLoading ? (
              <main className="wrap narrow">
                <p className="empty">Checking your session...</p>
              </main>
            ) : session ? (
              <CheckoutPage />
            ) : (
              <Navigate to="/account?mode=login&next=%2Fcheckout" replace />
            )
          }
        />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/admin/*" element={<AdminPage />} />
        <Route
          path="*"
          element={
            <main className="wrap">
              <div className="empty">
                <h1>Page not found</h1>
                <Link className="btn" to="/">
                  Return home
                </Link>
              </div>
            </main>
          }
        />
      </Routes>
      <CartDrawer />
      <ProductQuickViewModal />
      <StoreFooter />
      <WhatsAppContact />
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <StoreProvider>
          <AppRoutes />
        </StoreProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
}
