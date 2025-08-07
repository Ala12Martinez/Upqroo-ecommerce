// frontend/src/components/ProductCard.jsx
import React, { useState } from 'react';

const ProductCard = ({ product, onAddToCart, onEdit, onDelete, showAdminButtons = false }) => {
  const [showVideo, setShowVideo] = useState(false);

  /* ───────────────── Miniatura: usa imageUrl; si hay video, clic lo muestra */
  const thumb = product.imageUrl || 'https://via.placeholder.com/300x200?text=Sin+imagen';

  return (
    <div className="bg-black rounded-lg shadow p-4 flex flex-col h-full">
      {/* Imagen o vídeo */}
      {showVideo && product.videoUrl ? (
        <video
          src={product.videoUrl}
          controls
          autoPlay
          className="w-full h-48 object-cover rounded"
          onEnded={() => setShowVideo(false)}
        />
      ) : (
        <img
          src={thumb}
          alt={product.name}
          className={`w-full h-48 object-cover rounded ${product.videoUrl ? 'cursor-pointer' : ''}`}
          onClick={() => product.videoUrl && setShowVideo(true)}
        />
      )}

      {/* Info básica */}
      <h3 className="mt-3 font-semibold text-white text-lg flex-1">{product.name}</h3>
      <p className="text-white mb-2">${product.price}</p>

      {/* Botones */}
      <div className="mt-auto space-y-2">
        <button
          onClick={() => onAddToCart(product)}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white py-1 rounded"
        >
          Añadir al carrito
        </button>

        {showAdminButtons && (
          <div className="flex gap-2">
            <button
              onClick={() => onEdit(product._id)}
              className="flex-1 bg-green-500 hover:bg-gray-600 text-white py-1 rounded"
            >
              Editar
            </button>
            <button
              onClick={() => onDelete(product._id)}
              className="flex-1 bg-gray-600 hover:bg-green-700 text-white py-1 rounded"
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
