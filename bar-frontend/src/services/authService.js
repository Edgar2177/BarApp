import api from './api';

export const authService = {
  // POST /api/users/register - Registrar nuevo usuario
  register: async (userData) => {
    try {
      // ⭐⭐ CORRECCIÓN - Ruta completa /api/users/register ⭐⭐
      const response = await api.post('/users/register', userData);
      
      if (response.data.success) {
        // Guardar usuario en localStorage (sin password)
        localStorage.setItem('user', JSON.stringify({
          id: response.data.id,
          name: response.data.name,
          email: response.data.email
        }));
      }
      
      return response.data;
    } catch (error) {
      console.error('Error en registro:', error);
      throw new Error(error.response?.data?.error || 'Error al registrar usuario');
    }
  },

  // POST /api/users/login - Iniciar sesión
  login: async (email, password) => {
    try {
      // ⭐⭐ CORRECCIÓN - Ruta completa /api/users/login ⭐⭐
      const response = await api.post('/users/login', { email, password });
      
      if (response.data.success) {
        // Guardar usuario en localStorage
        localStorage.setItem('user', JSON.stringify(response.data.user));
        
        // Aquí puedes guardar el token cuando implementes JWT
        // localStorage.setItem('authToken', response.data.token);
      }
      
      return response.data;
    } catch (error) {
      console.error('Error en login:', error);
      throw new Error(error.response?.data?.error || 'Error al iniciar sesión');
    }
  },

  // Cerrar sesión
  logout: () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    window.location.href = '/login';
  },

  // Obtener usuario actual desde localStorage
  getCurrentUser: () => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  // Verificar si el usuario está autenticado
  isAuthenticated: () => {
    return localStorage.getItem('user') !== null;
  }
};