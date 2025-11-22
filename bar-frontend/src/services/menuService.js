import api from './api';

export const menuService = {
  // GET /api/menu - Obtener todos los productos del menú
  getMenu: async (category = null) => {
    try {
      const params = category ? { category } : {};
      const response = await api.get('/menu', { params });
      return response.data;
    } catch (error) {
      console.error('Error obteniendo menú:', error);
      throw new Error(error.response?.data?.error || 'Error al cargar el menú');
    }
  },

  // POST /api/menu - Agregar nuevo producto al menú
  addMenuItem: async (itemData) => {
    try {
      const response = await api.post('/menu', itemData);
      return response.data;
    } catch (error) {
      console.error('Error agregando producto:', error);
      throw new Error(error.response?.data?.error || 'Error al agregar producto');
    }
  },

  // PUT /api/menu/:id - Actualizar producto existente
  updateMenuItem: async (id, itemData) => {
    try {
      const response = await api.put(`/menu/${id}`, itemData);
      return response.data;
    } catch (error) {
      console.error('Error actualizando producto:', error);
      throw new Error(error.response?.data?.error || 'Error al actualizar producto');
    }
  },

  // DELETE /api/menu/:id - Eliminar producto
  deleteMenuItem: async (id) => {
    try {
      const response = await api.delete(`/menu/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error eliminando producto:', error);
      throw new Error(error.response?.data?.error || 'Error al eliminar producto');
    }
  },

  // GET /api/menu por categoría específica
  getMenuByCategory: async (category) => {
    try {
      const response = await api.get('/menu', { params: { category } });
      return response.data;
    } catch (error) {
      console.error('Error obteniendo menú por categoría:', error);
      throw new Error(error.response?.data?.error || 'Error al cargar el menú');
    }
  }
};