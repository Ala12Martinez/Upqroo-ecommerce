// ✨ Archivo base: App.jsx
// Temporalmente quitamos PrivateRoute del cart para probar

import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import PrivateRoute from './components/PrivateRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import GoogleAuthSuccess from './pages/GoogleAuthSuccess';
import ProductList from './pages/ProductList';
import ProductForm from './pages/ProductForm';
import CartPage from './pages/CartPage';

const Layout = ({ children }) => (
  <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
    <Navbar />
    <main className="px-4 py-8 max-w-screen-xl mx-auto">
      {children}
    </main>
  </div>
);

const App = () => {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route
            path="/"
            element={
              <Layout>
                <Home />
              </Layout>
            }
          />
          <Route
            path="/login"
            element={
              <Layout>
                <Login />
              </Layout>
            }
          />
          <Route
            path="/register"
            element={
              <Layout>
                <Register />
              </Layout>
            }
          />
          <Route
            path="/google-auth-success"
            element={<GoogleAuthSuccess />}
          />
          <Route
            path="/products"
            element={
              <Layout>
                <ProductList />
              </Layout>
            }
          />
          {/* 🔥 CART sin PrivateRoute para probar */}
          <Route
            path="/cart"
            element={
              <Layout>
                <CartPage />
              </Layout>
            }
          />
          <Route
            path="/product-form"
            element={
              <PrivateRoute>
                <Layout>
                  <ProductForm />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/product-form/:id"
            element={
              <PrivateRoute>
                <Layout>
                  <ProductForm />
                </Layout>
              </PrivateRoute>
            }
          />
        </Routes>
      </AuthProvider>
    </Router>
  );
};

export default App;