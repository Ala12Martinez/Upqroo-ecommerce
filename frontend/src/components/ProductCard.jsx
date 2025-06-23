import React from 'react';
import API from '../config/api';
import { useAuth } from '../context/AuthContext';

const ProductCard = ({ product, onAddToCart, onEdit, onDelete, showAdminButtons }) => {
  const { isAuthenticated } = useAuth();

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      alert('Necesitas iniciar sesión para añadir productos al carrito.');
      return;
    }
    try {
      await API.post('/cart', { productId: product._id, quantity: 1 }, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });
      alert('Producto añadido al carrito!');
      if (onAddToCart) {
        onAddToCart(product);
      }
    } catch (error) {
      console.error('Error adding to cart:', error.response?.data?.message || error.message);
      alert('Error al añadir producto al carrito: ' + (error.response?.data?.message || 'Hubo un error.'));
    }
  };

  return (
    <div className="border p-4 rounded-lg shadow-md flex flex-col justify-between">
      <div>
        <img src={product.imageUrl} alt={product.name} className="w-full h-48 object-cover rounded-md mb-4" />
        <h3 className="text-xl font-semibold mb-2">{product.name}</h3>
        <p className="text-gray-600 mb-2">{product.description}</p>
        <p className="text-lg font-bold mb-4">${product.price.toFixed(2)}</p>
        <p className="text-sm text-gray-500">Stock: {product.stock}</p>
      </div>
      <div className="mt-4">
        <button
          onClick={handleAddToCart}
          className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded w-full"
        >
          Añadir al Carrito
        </button>
        {showAdminButtons && isAuthenticated && (
          <div className="flex justify-between mt-2">
            <button
              onClick={() => onEdit(product._id)}
              className="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded mr-2 flex-1"
            >
              Editar
            </button>
            <button
              onClick={() => onDelete(product._id)}
              className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded flex-1"
            >
              Eliminar
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductCard;