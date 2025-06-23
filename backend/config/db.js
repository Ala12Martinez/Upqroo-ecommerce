// backend/config/db.js
const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // Asegúrate de que process.env.MONGO_URI esté cargado desde tu .env
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Conectado: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1); // Salir del proceso con fallo
  }
};

module.exports = connectDB;