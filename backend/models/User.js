const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  googleId: {
    type: String,
    unique: true,
    sparse: true, // Permite nulos para usuarios no-Google
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
  },
  password: {
    type: String,
    // No requerido si se usa solo Google login, pero es buena práctica para futuras expansiones
  },
  // Puedes añadir más campos si necesitas
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);