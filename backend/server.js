const express = require('express');
const dotenv = require('dotenv').config();
const connectDB = require('./config/db'); 
const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const cartRoutes = require('./routes/cart');
const cors = require('cors');
const passport = require('passport');
const uploadRoutes  = require('./routes/upload');   // 🆕

// Conectar a la base de datos
connectDB();

const app = express();

// Middlewares
app.use(cors({
  origin: process.env.CLIENT_URL, // Permite solo tu frontend
  credentials: true, // Importante para manejar cookies/sesiones si se usaran
}));
app.use(express.json()); // Body parser para JSON
app.use(express.urlencoded({ extended: false })); // Body parser para URL-encoded

// Inicializar Passport
app.use(passport.initialize());
// Asegúrate de que las estrategias de Passport se configuran en routes/auth.js
require('./routes/auth'); // Esto ejecutará la configuración de Passport


// Rutas
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/upload',   uploadRoutes);       
app.use('/api/upload', uploadRoutes);

// Mensaje de bienvenida
app.get('/', (req, res) => {
  res.send('API de E-commerce funcionando');
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log(`Servidor corriendo en el puerto ${PORT}`));