import React from 'react';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { StoreProvider } from './context/StoreContext';
import { ToastProvider } from './context/ToastContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';
import HomePage from './pages/HomePage';
import CatalogPage from './pages/CatalogPage';
import ProductDetailPage from './pages/ProductDetailPage';
import CartPage from './pages/CartPage';
import CheckoutAddressPage from './pages/CheckoutAddressPage';
import CheckoutPaymentPage from './pages/CheckoutPaymentPage';
import OrderSuccessPage from './pages/OrderSuccessPage';
import AccountOverviewPage from './pages/AccountOverviewPage';
import AccountOrdersPage from './pages/AccountOrdersPage';
import AccountOrderDetailPage from './pages/AccountOrderDetailPage';
import AccountAddressesPage from './pages/AccountAddressesPage';
import AdminPage from './pages/AdminPage';

function NotFoundPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-4">
      <p className="text-xs uppercase tracking-editorial text-ink-muted">404</p>
      <h1 className="font-display text-4xl text-ink">Page Not Found</h1>
      <p className="text-sm text-ink-secondary">
        The page you requested does not exist in the KORA storefront.
      </p>
      <div className="pt-2">
        <Link
          to="/"
          className="inline-block px-7 py-3.5 bg-ink text-canvas text-xs uppercase tracking-editorial font-medium"
        >
          Return Home
        </Link>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <StoreProvider>
          <ScrollToTop />
          <div className="min-h-screen flex flex-col bg-canvas text-ink overflow-x-clip">
            <Navbar />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/shop" element={<CatalogPage mode="shop" />} />
                <Route path="/category/:category" element={<CatalogPage mode="category" />} />
                <Route path="/search" element={<CatalogPage mode="search" />} />
                <Route path="/product/:slug" element={<ProductDetailPage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/checkout" element={<CheckoutAddressPage />} />
                <Route path="/checkout/payment" element={<CheckoutPaymentPage />} />
                <Route path="/order-success/:orderId" element={<OrderSuccessPage />} />
                <Route path="/account" element={<AccountOverviewPage />} />
                <Route path="/account/orders" element={<AccountOrdersPage />} />
                <Route path="/account/orders/:orderId" element={<AccountOrderDetailPage />} />
                <Route path="/account/addresses" element={<AccountAddressesPage />} />
                <Route path="/admin" element={<AdminPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </StoreProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
