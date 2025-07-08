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

  // 🚀 Cargar productos desde el backend
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await API.get('/products');
        console.log('📦 Productos recibidos:', response.data);
        setProducts(response.data);
        setLoading(false);
      } catch (err) {
        console.error('❌ Error al cargar productos:', err);
        setError('Error al cargar los productos.');
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  // 🔥 Función para mostrar notificación bonita
  const showNotification = (message) => {
    // Crear elemento de notificación
    const notification = document.createElement('div');
    notification.innerHTML = `
      <div style="
        position: fixed;
        top: 20px;
        right: 20px;
        background: #10B981;
        color: white;
        padding: 12px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 9999;
        font-family: system-ui, -apple-system, sans-serif;
        font-size: 14px;
        max-width: 300px;
        animation: slideIn 0.3s ease-out;
      ">
        🛒 ${message}
      </div>
    `;

    // Agregar estilos de animación si no existen
    if (!document.getElementById('cart-notification-styles')) {
      const styles = document.createElement('style');
      styles.id = 'cart-notification-styles';
      styles.textContent = `
        @keyframes slideIn {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOut {
          from { transform: translateX(0); opacity: 1; }
          to { transform: translateX(100%); opacity: 0; }
        }
      `;
      document.head.appendChild(styles);
    }

    document.body.appendChild(notification);

    // Remover notificación después de 3 segundos
    setTimeout(() => {
      const notificationElement = notification.querySelector('div');
      if (notificationElement) {
        notificationElement.style.animation = 'slideOut 0.3s ease-in';
        setTimeout(() => {
          if (document.body.contains(notification)) {
            document.body.removeChild(notification);
          }
        }, 300);
      }
    }, 3000);
  };

  const handleAddToCart = async (product) => {
    try {
      await API.post('/cart', {
        productId: product._id,
        quantity: 1
      }, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      // 🔥 Mostrar notificación mejorada
      showNotification(`${product.name} añadido al carrito`);
      
      // 🔥 Redirigir al carrito después de 1 segundo
      setTimeout(() => {
        navigate('/cart');
      }, 1000);
      
    } catch (err) {
      console.error('Error al añadir al carrito:', err);
      alert('No se pudo añadir el producto al carrito');
    }
  };

  // 🛠️ Función para insertar productos demo
  const handleInsertDemoProducts = async () => {
    try {
      const demoProducts = [
        {
          name: 'Taza mágica personalizada',
          description: 'Taza negra que revela el diseño con agua caliente. Perfecta para sorprender en cada sorbo.',
          price: 55,
          stock: 30,
          imageUrl: 'https://res.cloudinary.com/dozpkqn52/image/upload/v1751987801/taza_sxdtk9.jpg'
        },
        {
          name: 'Playera DryFit Premium',
          description: 'Playera deportiva de alta calidad con logo bordado. Tecnología que absorbe la humedad.',
          price: 150,
          stock: 25,
          imageUrl: 'https://res.cloudinary.com/dozpkqn52/image/upload/v1751987803/playera_g9bbte.jpg'
        },
        {
          name: 'Gorra UPQROO Oficial',
          description: 'Gorra oficial con bordado de alta calidad. Diseño moderno y cómodo para uso diario.',
          price: 90,
          stock: 40,
          imageUrl: 'https://res.cloudinary.com/dozpkqn52/image/upload/v1751987801/gorra_yvxyls.jpg'
        },
        {
          name: 'Sudadera Premium',
          description: 'Sudadera con capucha, material suave y diseño exclusivo.',
          price: 280,
          stock: 15,
          imageUrl: 'https://res.cloudinary.com/dozpkqn52/image/upload/v1751987801/sudadera_utycbl.jpg'
        },
        {
          name: 'Termo Inteligente',
          description: 'Termo con indicador de temperatura. Mantiene bebidas calientes por 12 horas.',
          price: 120,
          stock: 20,
          imageUrl: 'https://res.cloudinary.com/dozpkqn52/image/upload/v1751987801/termo_yc6jpc.png'
        },
        {
          name: 'Mochila Ejecutiva',
          description: 'Mochila resistente al agua con compartimento para laptop.',
          price: 350,
          stock: 12,
          imageUrl: 'https://res.cloudinary.com/dozpkqn52/image/upload/v1751987801/mochila_ah9wre.jpg'
        }
      ];

      for (const product of demoProducts) {
        await API.post('/products', product, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        });
      }

      alert('✅ Productos demo insertados exitosamente');
      window.location.reload();
    } catch (err) {
      console.error('❌ Error al insertar productos demo:', err);
      alert('Error al insertar productos demo.');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este producto?')) {
      try {
        await API.delete(`/products/${id}`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        });
        setProducts(products.filter(product => product._id !== id));
        alert('Producto eliminado exitosamente.');
      } catch (err) {
        setError('Error al eliminar el producto.');
        console.error(err);
      }
    }
  };

  const handleEdit = (id) => {
    navigate(`/product-form/${id}`);
  };

  // Filtrar y ordenar productos
  const filteredAndSortedProducts = products
    .filter(product =>
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.description.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      switch (sortBy) {
        case 'price-asc':
          return a.price - b.price;
        case 'price-desc':
          return b.price - a.price;
        case 'stock':
          return b.stock - a.stock;
        default:
          return a.name.localeCompare(b.name);
      }
    });

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-xl text-gray-600">Cargando productos...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center bg-white p-8 rounded-lg shadow-lg">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <p className="text-xl text-red-600 font-semibold">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-4">
            Nuestros Productos
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Descubre nuestra colección exclusiva de productos personalizados UPQROO
          </p>
        </div>

        {/* Controls Section */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
            {/* Search Bar */}
            <div className="relative flex-1 max-w-md">
              <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Buscar productos..."
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-4">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="name">Ordenar por Nombre</option>
                <option value="price-asc">Precio: Menor a Mayor</option>
                <option value="price-desc">Precio: Mayor a Menor</option>
                <option value="stock">Stock Disponible</option>
              </select>

              {/* Demo Products Button */}
              <button
                onClick={handleInsertDemoProducts}
                className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-semibold py-3 px-6 rounded-lg transform hover:scale-105 transition-all duration-300 shadow-lg flex items-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Cargar productos demo
              </button>
            </div>
          </div>

          {/* Results Counter */}
          <div className="mt-4 text-sm text-gray-600">
            Mostrando {filteredAndSortedProducts.length} de {products.length} productos
          </div>
        </div>

        {/* Products Grid */}
        {filteredAndSortedProducts.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-gray-400 text-6xl mb-4">📦</div>
            <h3 className="text-2xl font-semibold text-gray-600 mb-2">No hay productos disponibles</h3>
            <p className="text-gray-500 mb-6">
              {searchTerm ? 'No se encontraron productos que coincidan con tu búsqueda.' : 'Aún no hay productos en el catálogo.'}
            </p>
            {!searchTerm && (
              <button
                onClick={handleInsertDemoProducts}
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transform hover:scale-105 transition-all duration-300"
              >
                Agregar productos demo
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {filteredAndSortedProducts.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onAddToCart={handleAddToCart} 
                showAdminButtons={true}
              />
            ))}
          </div>
        )}

        {/* Add Product Button */}
        <div className="fixed bottom-8 right-8">
          <button
            onClick={() => navigate('/product-form')}
            className="bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-full shadow-2xl transform hover:scale-110 transition-all duration-300"
            title="Agregar nuevo producto"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            </button>
        </div>
      </div>
    </div>
  );
};

export default ProductList;