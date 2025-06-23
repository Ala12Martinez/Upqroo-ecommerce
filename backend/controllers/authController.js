const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '1h', // Token expira en 1 hora
  });
};

// @desc    Registrar nuevo usuario (si lo mantienes, si no, se enfoca en Google)
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Por favor, introduce todos los campos.' });
  }

  // Check if user exists
  const userExists = await User.findOne({ email });
  if (userExists) {
    return res.status(400).json({ message: 'El usuario ya existe.' });
  }

  // Hash password
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  // Create user
  const user = await User.create({
    email,
    password: hashedPassword,
  });

  if (user) {
    res.status(201).json({
      _id: user.id,
      email: user.email,
      token: generateToken(user._id),
    });
  } else {
    res.status(400).json({ message: 'Datos de usuario inválidos.' });
  }
};

// @desc    Autenticar usuario (login con correo/contraseña)
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  const { email, password } = req.body;

  // Check for user email
  const user = await User.findOne({ email });

  if (user && (await bcrypt.compare(password, user.password))) {
    res.json({
      _id: user.id,
      email: user.email,
      token: generateToken(user._id),
    });
  } else {
    res.status(400).json({ message: 'Credenciales inválidas.' });
  }
};

// @desc    Callback de Google OAuth
// @route   GET /api/auth/google/callback
// @access  Public (manejado por Passport)
const googleAuthCallback = async (req, res) => {
  // req.user viene de Passport y contiene el perfil del usuario de Google
  const { email, googleId } = req.user;

  // Validación del dominio @upqroo.edu.mx
  if (!email.endsWith('@upqroo.edu.mx')) {
    // Redirige al frontend con un mensaje de error si el dominio no es correcto
    return res.redirect(`${process.env.CLIENT_URL}/login?error=domain_invalid`);
  }

  // Validación de 9 números antes del dominio
  // Ejemplo: "123456789@upqroo.edu.mx"
  const emailParts = email.split('@');
  if (emailParts.length < 2) {
    return res.redirect(`${process.env.CLIENT_URL}/login?error=format_invalid`);
  }
  const localPart = emailParts[0];
  const nineNumbersRegex = /^\d{9}$/; // Valida exactamente 9 dígitos

  if (!nineNumbersRegex.test(localPart)) {
     return res.redirect(`${process.env.CLIENT_URL}/login?error=format_invalid`);
  }

  try {
    let user = await User.findOne({ email });

    if (!user) {
      // Si el usuario no existe, lo crea
      user = await User.create({
        googleId,
        email,
        // No se guarda contraseña si solo se usa Google login
      });
    } else if (!user.googleId) {
      // Si el usuario existe con ese email pero no tiene googleId, lo actualiza
      user.googleId = googleId;
      await user.save();
    }

    // Genera un token JWT para el frontend
    const token = generateToken(user._id);

    // Redirige al frontend con el token en la URL (o como cookie, más seguro)
    // Para simplificar, lo pasamos por URL. En producción usar cookies HttpOnly.
    res.redirect(`${process.env.CLIENT_URL}/google-auth-success?token=${token}`);

  } catch (error) {
    console.error('Error en el callback de Google:', error);
    res.redirect(`${process.env.CLIENT_URL}/login?error=server_error`);
  }
};


module.exports = {
  registerUser,
  loginUser,
  googleAuthCallback,
};