const jwt = require('jsonwebtoken');

const protect = (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      console.log('🔐 JWT decodificado:', decoded);

      if (!decoded.id) {
        return res.status(401).json({ message: 'Token válido pero sin ID de usuario.' });
      }

      req.user = decoded.id; // Aquí se fija que esté 'id', que tú sí generas bien

      next();
    } catch (error) {
      console.error('❌ Token inválido:', error.message);
      return res.status(401).json({ message: 'No autorizado, token inválido.' });
    }
  } else {
    return res.status(401).json({ message: 'No autorizado, no hay token.' });
  }
};

module.exports = { protect };
