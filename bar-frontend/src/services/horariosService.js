import api from './api';

export const horariosService = {
  // GET /api/horarios - Obtener horarios del bar
  getHorarios: async () => {
    try {
      const response = await api.get('/horarios');
      return response.data;
    } catch (error) {
      console.error('Error obteniendo horarios:', error);
      throw new Error('Error al cargar los horarios');
    }
  },

  // PUT /api/horarios - Actualizar horarios
  updateHorarios: async (horariosData) => {
    try {
      const response = await api.put('/horarios', horariosData);
      return response.data;
    } catch (error) {
      console.error('Error actualizando horarios:', error);
      throw new Error(error.response?.data?.error || 'Error al actualizar horarios');
    }
  }
};