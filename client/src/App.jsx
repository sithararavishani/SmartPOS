import { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';
import RoleRoute from './components/RoleRoute';
import Layout from './components/Layout';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Categories from './pages/Categories';
import Suppliers from './pages/Suppliers';
import Purchases from './pages/Purchases';
import Customers from './pages/Customers';
import POS from './pages/POS';
import Sales from './pages/Sales';
import Reports from './pages/Reports';
import Invoice from './pages/Invoice';
import AuditLogs from './pages/AuditLogs';
import Settings from './pages/Settings';

function App() {
  useEffect(() => {
    if (localStorage.getItem('theme') === 'dark') {
      document.documentElement.classList.add('dark');
    }
  }, []);

  return (
    <AuthProvider>
      <CartProvider>
        <Toaster position="top-right" />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Layout>
                    <Dashboard />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/products"
              element={
                <RoleRoute allow={['admin', 'manager']}>
                  <Layout>
                    <Products />
                  </Layout>
                </RoleRoute>
              }
            />
            <Route
              path="/categories"
              element={
                <RoleRoute allow={['admin', 'manager']}>
                  <Layout>
                    <Categories />
                  </Layout>
                </RoleRoute>
              }
            />
            <Route
              path="/suppliers"
              element={
                <RoleRoute allow={['admin', 'manager']}>
                  <Layout>
                    <Suppliers />
                  </Layout>
                </RoleRoute>
              }
            />
            <Route
              path="/purchases"
              element={
                <RoleRoute allow={['admin', 'manager']}>
                  <Layout>
                    <Purchases />
                  </Layout>
                </RoleRoute>
              }
            />
            <Route
              path="/customers"
              element={
                <ProtectedRoute>
                  <Layout>
                    <Customers />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/pos"
              element={
                <ProtectedRoute>
                  <Layout>
                    <POS />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/sales"
              element={
                <ProtectedRoute>
                  <Layout>
                    <Sales />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/reports"
              element={
                <RoleRoute allow={['admin', 'manager']}>
                  <Layout>
                    <Reports />
                  </Layout>
                </RoleRoute>
              }
            />
            <Route
              path="/settings"
              element={
                <RoleRoute allow={['admin', 'manager']}>
                  <Layout>
                    <Settings />
                  </Layout>
                </RoleRoute>
              }
            />
            <Route
              path="/audit-logs"
              element={
                <AdminRoute>
                  <Layout>
                    <AuditLogs />
                  </Layout>
                </AdminRoute>
              }
            />
            <Route
              path="/invoice/:id"
              element={
                <ProtectedRoute>
                  <Layout>
                    <Invoice />
                  </Layout>
                </ProtectedRoute>
              }
            />
          </Routes>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
