const Cart = require('../models/Cart');
const Product = require('../models/Product');
const ExcelJS = require('exceljs');

// @desc    Obtener el carrito del usuario
// @route   GET /api/cart
// @access  Private
const getUserCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ userId: req.user }).populate('items.productId', 'name price imageUrl'); // Popula para obtener info del producto, aunque ya guardamos nombre y precio.
    if (!cart) {
      return res.status(200).json({ items: [] }); // Devuelve un carrito vacío si no existe
    }
    res.json(cart);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Añadir producto al carrito
// @route   POST /api/cart
// @access  Private
const addItemToCart = async (req, res) => {
  const { productId, quantity } = req.body;
  const userId = req.user; // Viene del middleware de autenticación

  try {
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Producto no encontrado' });
    }
    if (product.stock < quantity) {
      return res.status(400).json({ message: `No hay suficiente stock para ${product.name}` });
    }

    let cart = await Cart.findOne({ userId });

    if (!cart) {
      // Crear nuevo carrito si no existe
      cart = new Cart({ userId, items: [] });
    }

    const itemIndex = cart.items.findIndex(item => item.productId.toString() === productId);

    if (itemIndex > -1) {
      // Si el item ya existe, actualizar cantidad
      cart.items[itemIndex].quantity += quantity;
    } else {
      // Si el item no existe, añadirlo
      cart.items.push({
        productId,
        name: product.name,
        price: product.price,
        quantity,
      });
    }

    await cart.save();
    res.status(200).json(cart);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Actualizar cantidad de un producto en el carrito
// @route   PUT /api/cart/:productId
// @access  Private
const updateCartItemQuantity = async (req, res) => {
  const { productId } = req.params;
  const { quantity } = req.body;
  const userId = req.user;

  try {
    if (quantity <= 0) {
      return res.status(400).json({ message: 'La cantidad debe ser mayor que cero.' });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Producto no encontrado.' });
    }
    if (product.stock < quantity) {
        return res.status(400).json({ message: `No hay suficiente stock para ${product.name}` });
    }


    const cart = await Cart.findOne({ userId });
    if (!cart) {
      return res.status(404).json({ message: 'Carrito no encontrado.' });
    }

    const itemIndex = cart.items.findIndex(item => item.productId.toString() === productId);

    if (itemIndex > -1) {
      cart.items[itemIndex].quantity = quantity;
      await cart.save();
      res.json(cart);
    } else {
      res.status(404).json({ message: 'Producto no encontrado en el carrito.' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Eliminar producto del carrito
// @route   DELETE /api/cart/:productId
// @access  Private
const removeItemFromCart = async (req, res) => {
  const { productId } = req.params;
  const userId = req.user;

  try {
    const cart = await Cart.findOne({ userId });
    if (!cart) {
      return res.status(404).json({ message: 'Carrito no encontrado.' });
    }

    const initialLength = cart.items.length;
    cart.items = cart.items.filter(item => item.productId.toString() !== productId);

    if (cart.items.length === initialLength) {
      return res.status(404).json({ message: 'Producto no encontrado en el carrito para eliminar.' });
    }

    await cart.save();
    res.json(cart);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Limpiar el carrito
// @route   DELETE /api/cart/clear
// @access  Private
const clearCart = async (req, res) => {
    try {
        const userId = req.user;
        const cart = await Cart.findOne({ userId });

        if (!cart) {
            return res.status(404).json({ message: 'Carrito no encontrado.' });
        }

        cart.items = []; // Vacía el array de items
        await cart.save();
        res.json({ message: 'Carrito vaciado exitosamente.', cart });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// @desc    Exportar carrito a Excel
// @route   GET /api/cart/export
// @access  Private
const exportCartToExcel = async (req, res) => {
  const userId = req.user;

  try {
    const cart = await Cart.findOne({ userId }).populate('items.productId');

    if (!cart || cart.items.length === 0) {
      return res.status(404).json({ message: 'El carrito está vacío o no existe.' });
    }

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Carrito de Compras');

    // Headers
    worksheet.columns = [
      { header: 'ID del Producto', key: 'productId', width: 30 },
      { header: 'Nombre del Producto', key: 'name', width: 40 },
      { header: 'Precio Unitario', key: 'price', width: 20 },
      { header: 'Cantidad', key: 'quantity', width: 15 },
      { header: 'Total', key: 'total', width: 20 },
    ];

    let grandTotal = 0;

    // Data rows
    cart.items.forEach(item => {
      const totalItem = item.price * item.quantity;
      grandTotal += totalItem;
      worksheet.addRow({
        productId: item.productId._id.toString(),
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        total: totalItem,
      });
    });

    // Add total row
    worksheet.addRow({}); // Empty row for spacing
    worksheet.addRow({ name: 'Total General', total: grandTotal });

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader('Content-Disposition', 'attachment; filename=' + 'carrito.xlsx');

    await workbook.xlsx.write(res);
    res.end();

  } catch (error) {
    console.error('Error al exportar carrito a Excel:', error);
    res.status(500).json({ message: 'Error al exportar el carrito a Excel.' });
  }
};


module.exports = {
  getUserCart,
  addItemToCart,
  updateCartItemQuantity,
  removeItemFromCart,
  clearCart,
  exportCartToExcel,
};