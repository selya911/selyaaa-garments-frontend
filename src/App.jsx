import { BrowserRouter as Router, Routes, Route, Outlet } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import StorefrontErrorBoundary from './components/StorefrontErrorBoundary';
import AdminRoute from './components/AdminRoute';
import Home from './pages/Home';
import ProductsPage from './pages/ProductsPage';
import CategoryPage from './pages/CategoryPage';
import ProductDetail from './pages/ProductDetail';
import Checkout from './pages/Checkout';
import AdminLayout from './components/AdminLayout';
import CustomerAuth from './pages/customer/Auth';

import Dashboard from './pages/admin/Dashboard';
import Products from './pages/admin/Products';
import Orders from './pages/admin/Orders';
import Customers from './pages/admin/Customers';
import Inventory from './pages/admin/Inventory';

function StorefrontLayout() {
  return (
    <StorefrontErrorBoundary>
      <div className="min-h-screen flex flex-col font-sans">
        <Navbar />
        <main className="flex-grow container mx-auto px-4 py-8 max-w-7xl">
          <Outlet />
        </main>
        <Footer />
      </div>
    </StorefrontErrorBoundary>
  );
}

function App() {
  return (
    <Router>
      <Routes>
        {/* Admin Routes - No Navbar/Footer here */}
        <Route path="/admin/login" element={<CustomerAuth />} />
        <Route path="/admin" element={<AdminRoute />}>
          <Route element={<AdminLayout />}>
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="products" element={<Products />} />
            <Route path="customers" element={<Customers />} />
            <Route path="orders" element={<Orders />} />
            <Route path="inventory" element={<Inventory />} />
          </Route>
        </Route>

        {/* Customer Routes */}
        <Route element={<StorefrontLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/products/:categorySlug" element={<CategoryPage />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/login" element={<CustomerAuth />} />
          <Route path="/register" element={<CustomerAuth />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
