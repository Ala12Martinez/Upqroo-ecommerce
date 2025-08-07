// backend/controllers/productController.js
const Product = require('../models/Product');

/* =========================================================
   GET  /api/products
   Obtener todos los productos
   ========================================================= */
const getProducts = async (_req, res) => {
  try {
    const products = await Product.find({});
    return res.json(products);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

/* =========================================================
   GET  /api/products/:id
   Obtener un producto por ID
   ========================================================= */
const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product)
      return res.status(404).json({ message: 'Producto no encontrado' });
    return res.json(product);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

/* =========================================================
   POST /api/products
   Crear un nuevo producto (videoUrl opcional)
   ========================================================= */
const createProduct = async (req, res) => {
  const { name, description, price, stock, imageUrl, videoUrl = '' } = req.body;

  if (!name || !description || !price || !stock) {
    return res
      .status(400)
      .json({ message: 'Por favor, rellena todos los campos requeridos.' });
  }

  try {
    const product = new Product({
      name,
      description,
      price,
      stock,
      imageUrl,
      videoUrl, // queda vacío si no envías nada
    });

    const created = await product.save();
    return res.status(201).json(created);
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

/* =========================================================
   PUT /api/products/:id
   Actualizar un producto existente
   ========================================================= */
const updateProduct = async (req, res) => {
  const { name, description, price, stock, imageUrl, videoUrl } = req.body;

  try {
    const product = await Product.findById(req.params.id);
    if (!product)
      return res.status(404).json({ message: 'Producto no encontrado' });

    product.name        = name        ?? product.name;
    product.description = description ?? product.description;
    product.price       = price       ?? product.price;
    product.stock       = stock       ?? product.stock;
    product.imageUrl    = imageUrl    || product.imageUrl;
    product.videoUrl    = videoUrl    ?? product.videoUrl;

    const updated = await product.save();
    return res.json(updated);
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

/* =========================================================
   DELETE /api/products/:id
   Eliminar un producto
   ========================================================= */
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product)
      return res.status(404).json({ message: 'Producto no encontrado' });

    await Product.deleteOne({ _id: req.params.id });
    return res.json({ message: 'Producto eliminado' });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
