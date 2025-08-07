// frontend/src/pages/ProductForm.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import API from '../config/api';

const ProductForm = () => {
  const [name, setName]           = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice]         = useState('');
  const [stock, setStock]         = useState('');
  const [imageUrl, setImageUrl]   = useState('');
  const [videoUrl, setVideoUrl]   = useState('');   // 🆕 campo vídeo
  const [uploading, setUploading] = useState(false);
  const [message, setMessage]     = useState('');

  const navigate    = useNavigate();
  const { id }      = useParams();
  const isEditing   = Boolean(id);

  /* ---------- Cargar producto al editar ---------- */
  useEffect(() => {
    if (isEditing) {
      (async () => {
        try {
          const { data } = await API.get(`/products/${id}`);
          setName(data.name);
          setDescription(data.description);
          setPrice(data.price);
          setStock(data.stock);
          setImageUrl(data.imageUrl);
          setVideoUrl(data.videoUrl || '');
        } catch (err) {
          setMessage('Error al cargar el producto.');
          navigate('/products');
        }
      })();
    }
  }, [id, isEditing, navigate]);

  /* ---------- Subida de imagen a Cloudinary ---------- */
  const handleImageUpload = async e => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);

      const { data } = await API.post('/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${localStorage.getItem('token') || ''}`,
        },
      });

      setImageUrl(data.url);
    } catch (err) {
      alert('Error al subir la imagen');
    } finally {
      setUploading(false);
    }
  };

  /* ---------- Guardar ---------- */
  const handleSubmit = async e => {
    e.preventDefault();
    setMessage('');

    const body = {
      name,
      description,
      price: parseFloat(price),
      stock: parseInt(stock),
      imageUrl,
      videoUrl,                // 🆕 enviar vídeo
    };

    try {
      if (isEditing) {
        await API.put(`/products/${id}`, body, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        });
        setMessage('Producto actualizado exitosamente!');
      } else {
        await API.post('/products', body, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        });
        setMessage('Producto creado exitosamente!');
      }
      setTimeout(() => navigate('/products'), 1500);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Error al guardar el producto.');
    }
  };

  return (
    <div className="container mx-auto p-4 max-w-lg">
      <h1 className="text-3xl font-bold mb-6 text-center">
        {isEditing ? 'Editar Producto' : 'Crear Nuevo Producto'}
      </h1>

      {message && (
        <p
          className={`text-center mb-4 ${
            message.includes('Error') ? 'text-red-500' : 'text-green-500'
          }`}
        >
          {message}
        </p>
      )}

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-md space-y-4">
        {/* Nombre */}
        <div>
          <label className="block font-bold mb-1">Nombre del Producto:</label>
          <input
            className="border rounded w-full p-2"
            value={name}
            onChange={e => setName(e.target.value)}
            required
          />
        </div>

        {/* Descripción */}
        <div>
          <label className="block font-bold mb-1">Descripción:</label>
          <textarea
            className="border rounded w-full p-2"
            rows="3"
            value={description}
            onChange={e => setDescription(e.target.value)}
            required
          />
        </div>

        {/* Precio y Stock */}
        <div className="flex gap-4">
          <div className="flex-1">
            <label className="block font-bold mb-1">Precio:</label>
            <input
              type="number"
              step="0.01"
              className="border rounded w-full p-2"
              value={price}
              onChange={e => setPrice(e.target.value)}
              required
            />
          </div>
          <div className="flex-1">
            <label className="block font-bold mb-1">Stock:</label>
            <input
              type="number"
              className="border rounded w-full p-2"
              value={stock}
              onChange={e => setStock(e.target.value)}
              required
            />
          </div>
        </div>

        {/* Imagen */}
        <div>
          <label className="block font-bold mb-1">Imagen:</label>
          <input type="file" accept="image/*" onChange={handleImageUpload} />
          {uploading && <p className="text-sm text-blue-500">Subiendo...</p>}
          {imageUrl && <img src={imageUrl} alt="preview" className="h-32 mt-2 rounded" />}
        </div>

        {/* 🆕 Vídeo */}
        <div>
          <label className="block font-bold mb-1">Enlace de vídeo (opcional):</label>
          <input
            type="text"
            className="border rounded w-full p-2"
            placeholder="https://res.cloudinary.com/.../video.mp4"
            value={videoUrl}
            onChange={e => setVideoUrl(e.target.value)}
          />
        </div>

        {/* Submit */}
        <button
          type="submit"
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold w-full py-2 rounded"
          disabled={uploading}
        >
          {isEditing ? 'Actualizar Producto' : 'Crear Producto'}
        </button>
      </form>
    </div>
  );
};

export default ProductForm;
