import React, { useEffect, useState } from 'react';
import API from '../config/api';
import ProductCard from '../components/ProductCard';
import { useNavigate } from 'react-router-dom';

const ProductList = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data } = await API.get('/products');
        setProducts(data);
      } catch {
        setError('Error al cargar los productos.');
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const handleAddToCart = async (product) => {
    /* ... */
  };
  const handleInsertDemoProducts = async () => {/* ... */};
  const handleEdit = (id) => navigate(`/product-form/${id}`);
  const handleDelete = async (id) => {/* ... */};

  const filtered = products
    .filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'stock') return b.stock - a.stock;
      return a.name.localeCompare(b.name);
    });

  if (loading) return (
    <div className="flex items-center justify-center h-screen bg-gradient-to-b from-white to-gray-100">
      <div className="loader" />
    </div>
  );
  if (error) return (
    <div className="flex items-center justify-center h-screen">
      <p className="text-red-600 text-xl">{error}</p>
    </div>
  );

  return (
    <div className="w-full">
      {/* Video Hero */}
      <div className="relative h-[500px] overflow-hidden">
        <video
          src="https://res.cloudinary.com/dozpkqn52/video/upload/v1753865943/banner_ul9iyl.mp4"
          autoPlay muted loop playsInline
          className="absolute top-0 left-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black bg-opacity-30 flex flex-col items-center justify-center text-center px-6">
          <h1 className="text-6xl md:text-7xl font-bold text-white mb-3">
            ¡Bienvenido a UPQROO!
          </h1>
          <p className="text-lg md:text-2xl text-gray-200 max-w-2xl">
            Explora productos únicos y personalizados con estilo y facilidad.
          </p>
        </div>
      </div>

      {/* Controls Floating Card */}
      <div className="relative -mt-16 mb-12 px-4">
        <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-lg flex flex-col md:flex-row items-center md:justify-between p-6 gap-4">
          <input
            type="text"
            placeholder="🔍 Busca tus productos..."
            className="flex-1 border border-gray-200 rounded-full py-3 px-5 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value)}
            className="border border-gray-200 rounded-full py-3 px-4 focus:outline-none focus:ring-2 focus:ring-indigo-400"
          >
            <option value="name">Nombre</option>
            <option value="price-asc">Precio ⬆️</option>
            <option value="price-desc">Precio ⬇️</option>
            <option value="stock">Stock</option>
          </select>
          <button
            onClick={handleInsertDemoProducts}
            className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-full py-3 px-6 transition-transform transform hover:scale-105">
            + Productos Demo
          </button>
        </div>
      </div>

      {/* Product Grid */}
      <div className="px-4 pb-16">
        <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
          {filtered.map(prod => (
            <ProductCard
              key={prod._id}
              product={prod}
              onAddToCart={handleAddToCart}
              onEdit={handleEdit}
              onDelete={handleDelete}
              showAdminButtons
            />
          ))}
        </div>
      </div>

      {/* Add New Button */}
      <button
        onClick={() => navigate('/product-form')}
        className="fixed bottom-6 right-6 bg-indigo-600 hover:bg-indigo-700 text-white p-4 rounded-full shadow-xl transition-transform transform hover:scale-110">
        ➕
      </button>
    </div>
  );
};

export default ProductList;
