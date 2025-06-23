const express = require('express');
const router = express.Router();
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const {
  registerUser,
  loginUser,
  googleAuthCallback,
} = require('../controllers/authController');
const User = require('../models/User'); // Necesario para Passport

// Configuración de Passport (antes de usar las rutas de Passport)
passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: '/api/auth/google/callback', // Ruta de callback en tu backend
  },
  async (accessToken, refreshToken, profile, done) => {
    try {
      // Aquí puedes buscar o crear el usuario en tu base de datos
      let user = await User.findOne({ googleId: profile.id });

      if (user) {
        return done(null, user); // Usuario existente
      } else {
        // Asegúrate de que el correo existe y es el primero del perfil
        const email = profile.emails && profile.emails.length > 0 ? profile.emails[0].value : null;

        if (!email) {
            return done(new Error('No email found in Google profile.'), null);
        }

        // Simplemente pasamos la información, la validación se hace en el controlador
        // para poder redirigir con un mensaje de error claro.
        return done(null, { googleId: profile.id, email: email });
      }
    } catch (err) {
      return done(err, null);
    }
  }
));

// Necesario para serializar/deserializar usuario en sesión de Passport
passport.serializeUser((user, done) => {
  done(null, user);
});

passport.deserializeUser((user, done) => {
  done(null, user);
});


// Rutas de autenticación
router.post('/register', registerUser);
router.post('/login', loginUser);

// Ruta para iniciar la autenticación de Google
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));

// Ruta de callback de Google
router.get('/google/callback',
  passport.authenticate('google', { failureRedirect: `${process.env.CLIENT_URL}/login?error=auth_failed`, session: false }), // No usamos sesiones, redirigimos
  googleAuthCallback // Nuestro controlador para la lógica de validación y generación de token
);


module.exports = router;