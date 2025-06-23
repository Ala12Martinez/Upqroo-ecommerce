// src/pages/CartPage.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../config/api';           // ← ruta corregida
import * as XLSX from 'xlsx';

const CartPage = () => {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);

  /* ------------------ Cargar carrito ------------------ */
  useEffect(() => { fetchCart(); }, []);

  const fetchCart = async () => {
    try {
      setLoading(true);
      const { data } = await API.get('/cart', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      setCartItems(data.items || []);
    } catch (err) {
      console.error('Error al cargar carrito:', err);
      setCartItems([]);
    } finally {
      setLoading(false);
    }
  };

  /* ------------------ Acciones CRUD ------------------ */
  const updateQuantity = async (productId, qty) => {
    if (qty === 0) return removeFromCart(productId);
    try {
      await API.put(`/cart/${productId}`, { quantity: qty }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      setCartItems(prev =>
        prev.map(i => i.productId._id === productId ? { ...i, quantity: qty } : i),
      );
    } catch (err) {
      console.error('Error al actualizar cantidad:', err);
      alert('Error al actualizar la cantidad');
    }
  };

  const removeFromCart = async (productId) => {
    try {
      await API.delete(`/cart/${productId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      setCartItems(prev => prev.filter(i => i.productId._id !== productId));
    } catch (err) {
      console.error('Error al eliminar producto:', err);
      alert('Error al eliminar el producto');
    }
  };

  const clearCart = async () => {
    try {
      await API.delete('/cart/clear', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      setCartItems([]);
    } catch (err) {
      console.error('Error al limpiar carrito:', err);
      alert('Error al limpiar el carrito');
    }
  };

  /* ------------------ Utils ------------------ */
  const getTotalPrice = () =>
    cartItems.reduce((t, i) => t + i.price * i.quantity, 0);

  const getTotalItems = () =>
    cartItems.reduce((t, i) => t + i.quantity, 0);

  const exportToExcel = async () => {
    try {
      const res = await API.get('/cart/export', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        responseType: 'blob',
      });
      const url = URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      const fecha = new Date().toLocaleDateString('es-ES').replace(/\//g, '-');
      link.href = url;
      link.download = `carrito_${fecha}.xlsx`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Error al exportar:', err);
      alert('Error al exportar el carrito');
    }
  };

  /* ------------------ UI ------------------ */
  if (loading) {
    return (
      <div className="max-w-4xl mx-auto text-center py-12">
        <p className="text-2xl">Cargando carrito...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">🛒 Tu Carrito de Compras</h1>
          {cartItems.length > 0 && (
            <p className="text-gray-600 mt-2">
              {getTotalItems()} {getTotalItems() === 1 ? 'producto' : 'productos'} en tu carrito
            </p>
          )}
        </div>

        {cartItems.length > 0 && (
          <div className="flex space-x-3">
            <button
              onClick={exportToExcel}
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center space-x-2"
            >
              <span>📊</span><span>Exportar a Excel</span>
            </button>
            <button
              onClick={() => window.confirm('¿Vaciar carrito?') && clearCart()}
              className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 flex items-center space-x-2"
            >
              <span>🗑️</span><span>Vaciar Carrito</span>
            </button>
          </div>
        )}
      </div>

      {/* Carrito vacío */}
      {cartItems.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <div className="text-6xl mb-4">🛒</div>
          <h2 className="text-2xl font-semibold text-gray-600 mb-4">Tu carrito está vacío</h2>
          <p className="text-gray-500 mb-6">¡Agrega algunos productos increíbles!</p>
          <button
            onClick={() => navigate('/products')}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
          >
            Ver Productos
          </button>
        </div>
      ) : (
        <>
          {/* Items */}
          <div className="bg-white rounded-lg shadow-md">
            {cartItems.map(item => (
              <div key={item.productId._id} className="flex items-center p-6 border-b last:border-b-0">
                <img
                  src={item.productId.imageUrl || 'https://via.placeholder.com/100'}
                  alt={item.name}
                  className="w-20 h-20 object-cover rounded-lg mr-4"
                />
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-800">{item.name}</h3>
                  <p className="text-gray-600">${item.price}</p>
                </div>
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => updateQuantity(item.productId._id, item.quantity - 1)}
                    className="w-8 h-8 rounded-full bg-gray-200 hover:bg-gray-300"
                    disabled={item.quantity <= 1}
                  >
                    -
                  </button>
                  <span className="w-8 text-center font-semibold">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.productId._id, item.quantity + 1)}
                    className="w-8 h-8 rounded-full bg-gray-200 hover:bg-gray-300"
                  >
                    +
                  </button>
                </div>
                <div className="ml-6 text-right">
                  <p className="text-lg font-semibold text-gray-800">
                    ${(item.price * item.quantity).toFixed(2)}
                  </p>
                  <button
                    onClick={() =>
                      window.confirm(`¿Eliminar ${item.name}?`) &&
                      removeFromCart(item.productId._id)
                    }
                    className="text-red-500 hover:text-red-700 text-sm mt-1"
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Resumen */}
          <div className="bg-white rounded-lg shadow-md p-6 mt-6">
            <div className="flex justify-between items-center mb-4">
              <span className="text-xl font-semibold text-gray-800">Total:</span>
              <span className="text-2xl font-bold text-blue-600">${getTotalPrice().toFixed(2)}</span>
            </div>
            <div className="flex space-x-4">
              <button
                onClick={() => navigate('/products')}
                className="flex-1 bg-gray-200 text-gray-800 py-3 px-6 rounded-lg hover:bg-gray-300"
              >
                Continuar Comprando
              </button>
              <button className="flex-1 bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700">
                Proceder al Pago
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default CartPage;
