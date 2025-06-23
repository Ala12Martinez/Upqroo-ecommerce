import { createContext, useContext, useState, useEffect } from 'react';
import API from '../config/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [isAuthenticated, setIsAuthenticated] = useState(!!token);

  // Intentar cargar el usuario si hay un token al iniciar
  useEffect(() => {
    if (token) {
      // Podrías añadir una llamada a la API para validar el token y obtener datos del usuario
      // Por ahora, asumimos que si hay token, el usuario está autenticado.
      // En una app real, aquí harías una petición para obtener el perfil del usuario.
      setIsAuthenticated(true);
      // Para este ejemplo simple, no estamos guardando datos del usuario en el token,
      // solo el ID. Si quieres guardar más datos, modifíca el backend JWT.
      // setUser(decodeToken(token)); // Si tuvieras una función para decodificar
    } else {
      setIsAuthenticated(false);
      setUser(null);
    }
  }, [token]);

  const login = (jwtToken) => {
    localStorage.setItem('token', jwtToken);
    setToken(jwtToken);
    setIsAuthenticated(true);
    // Aquí podrías decodificar el token para obtener datos básicos del usuario
    // o hacer una llamada a una API /api/auth/me
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setIsAuthenticated(false);
    setUser(null);
  };

  const authGoogle = async () => {
    // Redirige al usuario al backend para iniciar el flujo de Google OAuth
    window.location.href = `${import.meta.env.VITE_API_BASE_URL}/auth/google`;
  };

  const value = {
    user,
    token,
    isAuthenticated,
    login,
    logout,
    authGoogle,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);