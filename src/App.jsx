import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// Import components
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Import pages
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import ProductList from './pages/ProductList';
import AddProduct from './pages/AddProduct';
import Billing from './pages/Billing';
import SuperAdminPanel from './pages/SuperAdminPanel';

// Layout wrapper for protected pages that requires authentication and shows Navbar
const ProtectedLayout = ({ children }) => {
  return (
    <ProtectedRoute>
      <Navbar />
      <div className="container pb-5">
        {children}
      </div>
    </ProtectedRoute>
  );
};

// Dynamic fallback redirect component
const FallbackRedirect = () => {
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');
  
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return role === 'SUPER_ADMIN' ? <Navigate to="/superadmin" replace /> : <Navigate to="/dashboard" replace />;
};

function App() {
  return (
    <Router>
      <Routes>
        {/* Unprotected Auth Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* Protected Dashboard, Products, Billing & Super Admin Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedLayout>
              <Dashboard />
            </ProtectedLayout>
          }
        />
        <Route
          path="/products"
          element={
            <ProtectedLayout>
              <ProductList />
            </ProtectedLayout>
          }
        />
        <Route
          path="/products/add"
          element={
            <ProtectedLayout>
              <AddProduct />
            </ProtectedLayout>
          }
        />
        <Route
          path="/products/edit/:id"
          element={
            <ProtectedLayout>
              <AddProduct />
            </ProtectedLayout>
          }
        />
        <Route
          path="/billing"
          element={
            <ProtectedLayout>
              <Billing />
            </ProtectedLayout>
          }
        />
        <Route
          path="/superadmin"
          element={
            <ProtectedLayout>
              <SuperAdminPanel />
            </ProtectedLayout>
          }
        />

        {/* Default route redirect */}
        <Route path="*" element={<FallbackRedirect />} />
      </Routes>
    </Router>
  );
}

export default App;
