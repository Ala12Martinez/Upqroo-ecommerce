import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import GoogleButton from 'react-google-button'; // Importa el botón de Google

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login, isAuthenticated, authGoogle } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState('');

  useEffect(() => {
    // Si ya está autenticado, redirige a la página principal
    if (isAuthenticated) {
      navigate('/');
    }

    // Manejar errores de redirección de Google OAuth
    const params = new URLSearchParams(location.search);
    const authError = params.get('error');
    if (authError) {
      switch (authError) {
        case 'domain_invalid':
          setError('Solo se permiten correos @upqroo.edu.mx.');
          break;
        case 'format_invalid':
          setError('El formato del correo @upqroo.edu.mx es incorrecto. Debe tener 9 números antes del dominio.');
          break;
        case 'auth_failed':
          setError('La autenticación con Google falló. Inténtalo de nuevo.');
          break;
        case 'server_error':
          setError('Error del servidor durante la autenticación de Google. Inténtalo de nuevo.');
          break;
        default:
          setError('Error de autenticación. Inténtalo de nuevo.');
      }
    }
  }, [isAuthenticated, navigate, location.search]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      // Por simplicidad, este ejemplo se enfoca en Google Login.
      // Si quieres implementar un login tradicional con correo/contraseña:
      // const response = await API.post('/auth/login', { email, password });
      // login(response.data.token);
      // alert('Inicio de sesión exitoso!');
      // navigate('/');
      alert('El login tradicional no está implementado en este ejemplo. Usa Google Login.');

    } catch (err) {
      setError(err.response?.data?.message || 'Error al iniciar sesión.');
      console.error(err);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-sm">
        <h2 className="text-2xl font-bold mb-6 text-center">Iniciar Sesión</h2>
        {error && <p className="text-red-500 text-center mb-4">{error}</p>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-gray-700">Correo Electrónico</label>
            <input
              type="email"
              className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled // Deshabilita el login tradicional para forzar Google
            />
          </div>
          <div>
            <label className="block text-gray-700">Contraseña</label>
            <input
              type="password"
              className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled // Deshabilita el login tradicional para forzar Google
            />
          </div>
          <button
            type="submit"
            className="w-full bg-blue-500 text-white py-2 px-4 rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50"
            disabled // Deshabilita el login tradicional para forzar Google
          >
            Iniciar Sesión
          </button>
        </form>
        <div className="mt-6 text-center">
          <p className="mb-4">O inicia sesión con:</p>
          {/* Botón de Google */}
          <GoogleButton
            onClick={authGoogle}
            className="mx-auto" // Centrar el botón
          />
        </div>
      </div>
    </div>
  );
};

export default Login;