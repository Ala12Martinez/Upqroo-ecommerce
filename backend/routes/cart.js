const express = require('express');
const router = express.Router();
const {
  getUserCart,
  addItemToCart,
  updateCartItemQuantity,
  removeItemFromCart,
  clearCart,
  exportCartToExcel,
} = require('../controllers/cartController');
const { protect } = require('../middleware/authMiddleware');

router.route('/')
  .get(protect, getUserCart)
  .post(protect, addItemToCart);

router.delete('/clear', protect, clearCart); // Ruta para vaciar el carrito
router.get('/export', protect, exportCartToExcel); // Ruta para exportar a Excel

router.route('/:productId')
  .put(protect, updateCartItemQuantity)
  .delete(protect, removeItemFromCart);

module.exports = router;