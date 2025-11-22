import React, { useState, useEffect } from 'react';
import { ubicacionService } from '../services/ubicacionService';
import Swal from 'sweetalert2';

export default function Ubicacion() {
  const [ubicacion, setUbicacion] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUbicacion();
  }, []);

  const loadUbicacion = async () => {
    try {
      setLoading(true);
      const data = await ubicacionService.getUbicacion();
      setUbicacion(data);
    } catch (error) {
      console.error('Error cargando ubicación:', error);
      Swal.fire('Error', 'No se pudo cargar la información de ubicación', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container py-5">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Cargando ubicación...</span>
          </div>
          <p className="mt-2">Cargando información de ubicación...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <div className="row">
        <div className="col-md-6">
          <div className="card shadow mb-4">
            <div className="card-header bg-primary text-white">
              <h2 className="h4 mb-0">📍 Nuestra Ubicación</h2>
            </div>
            <div className="card-body">
              <div className="mb-3">
                <h5 className="text-primary">Dirección</h5>
                <p className="fs-6">{ubicacion?.direccion || 'Av. Principal 123, Ciudad'}</p>
              </div>
              
              <div className="mb-3">
                <h5 className="text-primary">Teléfono</h5>
                <p className="fs-6">{ubicacion?.telefono || '+123 456 7890'}</p>
              </div>
              
              <div className="mb-3">
                <h5 className="text-primary">Email</h5>
                <p className="fs-6">{ubicacion?.email || 'contacto@elbar.com'}</p>
              </div>

              <div className="mt-4">
                <a 
                  href={ubicacion?.mapa_url || 'https://maps.google.com'} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                >
                  📍 Ver en Google Maps
                </a>
              </div>
            </div>
          </div>
        </div>
        
        <div className="col-md-6">
          <div className="card shadow">
            <div className="card-body">
              <h5 className="card-title">🚗 Cómo Llegar</h5>
              <div className="mb-3">
                <strong>En transporte público:</strong>
                <ul>
                  <li>Metro: Estación Centro (Línea 1)</li>
                  <li>Bus: Rutas 101, 205, 304</li>
                </ul>
              </div>
              
              <div className="mb-3">
                <strong>En auto:</strong>
                <ul>
                  <li>Estacionamiento gratuito disponible</li>
                  <li>Valet parking los fines de semana</li>
                </ul>
              </div>

              <div className="text-center mt-4">
                <button 
                  className="btn btn-outline-primary btn-sm"
                  onClick={loadUbicacion}
                >
                  Actualizar Información
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}