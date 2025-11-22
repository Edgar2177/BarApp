import api from './api';

export const ubicacionService = {
  // GET /api/ubicacion - Obtener información de ubicación
  getUbicacion: async () => {
    try {
      const response = await api.get('/ubicacion');
      return response.data;
    } catch (error) {
      console.error('Error obteniendo ubicación:', error);
      throw new Error('Error al cargar la ubicación');
    }
  }
};