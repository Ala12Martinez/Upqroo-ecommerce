import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { isAuthenticated, logout } = useAuth();

  return (
    <nav className="bg-gray-800 p-4 text-white">
      <div className="container mx-auto flex justify-between items-center">
        <Link to="/" className="text-xl font-bold">E-commerce</Link>
        <ul className="flex space-x-4">
          {/* <li><Link to="/">Inicio</Link></li>
          <li><Link to="/products">Productos</Link></li>
          <li><Link to="/cart">Carrito</Link></li> */}
          {isAuthenticated ? (
            <>
              <li><button onClick={logout} className="bg-red-500 hover:bg-red-700 text-white font-bold py-1 px-3 rounded">Cerrar Sesión</button></li>
            </>
          ) : (
            <>
              {/* <li><Link to="/login">Iniciar Sesión</Link></li>
              <li><Link to="/register">Registrarse</Link></li> */}
            </>
          )}
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;