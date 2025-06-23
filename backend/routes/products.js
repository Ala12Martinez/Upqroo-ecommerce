const express = require('express');
const router = express.Router();
const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController');
const { protect } = require('../middleware/authMiddleware'); // Asegura que solo usuarios autenticados pueden usar el CRUD

router.route('/')
  .get(getProducts)
  .post(protect, createProduct); // Solo autenticados pueden crear

router.route('/:id')
  .get(getProductById)
  .put(protect, updateProduct) // Solo autenticados pueden actualizar
  .delete(protect, deleteProduct); // Solo autenticados pueden eliminar

module.exports = router;