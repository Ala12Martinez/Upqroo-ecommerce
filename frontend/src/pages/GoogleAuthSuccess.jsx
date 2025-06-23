import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const GoogleAuthSuccess = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { login } = useAuth();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const token = params.get('token');

    if (token) {
      login(token);
      navigate('/'); // Redirige a la página principal después del login exitoso
    } else {
      navigate('/login?error=no_token'); // Si no hay token, redirige al login con error
    }
  }, [location, navigate, login]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="text-center">
        <p className="text-xl">Iniciando sesión con Google...</p>
        <p className="text-gray-500">Por favor, espera...</p>
      </div>
    </div>
  );
};

export default GoogleAuthSuccess;