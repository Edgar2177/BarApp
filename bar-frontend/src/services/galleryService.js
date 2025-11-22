import api from './api';

export const galleryService = {
  // GET /api/gallery - Obtener todas las imágenes
  getGallery: async () => {
    try {
      const response = await api.get('/gallery');
      return response.data;
    } catch (error) {
      console.error('Error obteniendo galería:', error);
      throw new Error(error.response?.data?.error || 'Error al cargar la galería');
    }
  },

  // POST /api/gallery - Subir nueva imagen
  addImage: async (imageData) => {
    try {
      const response = await api.post('/gallery', imageData);
      return response.data;
    } catch (error) {
      console.error('Error subiendo imagen:', error);
      throw new Error(error.response?.data?.error || 'Error al subir imagen');
    }
  },

  // DELETE /api/gallery/:id - Eliminar imagen
  deleteImage: async (id) => {
    try {
      const response = await api.delete(`/gallery/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error eliminando imagen:', error);
      throw new Error(error.response?.data?.error || 'Error al eliminar imagen');
    }
  }
};