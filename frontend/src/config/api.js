// ✅ Config global de Axios
import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  // Puedes setear headers por defecto aquí si hace falta
  // headers: { 'Content-Type': 'application/json' }
});

export default API;
