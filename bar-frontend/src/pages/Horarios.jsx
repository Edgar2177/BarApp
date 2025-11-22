import React, { useState, useEffect } from 'react';
import { horariosService } from '../services/horariosService';
import HorariosForm from '../components/HorariosForm';
import Swal from 'sweetalert2';

export default function Horarios() {
  const [horarios, setHorarios] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  // Cargar horarios al montar el componente
  useEffect(() => {
    loadHorarios();
  }, []);

  // Recargar horarios cuando se cierra el formulario
  useEffect(() => {
    if (!showForm) {
      loadHorarios();
    }
  }, [showForm]);

  const loadHorarios = async () => {
    try {
      setLoading(true);
      const data = await horariosService.getHorarios();
      
      // Forzar nueva referencia del objeto para garantizar re-render
      setHorarios({ ...data });
      
    } catch (error) {
      console.error('Error cargando horarios:', error);
      Swal.fire('Error', 'No se pudieron cargar los horarios', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container py-5">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Cargando horarios...</span>
          </div>
          <p className="mt-2">Cargando horarios...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-8">
          <div className="card shadow">
            <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">
              <h2 className="h4 mb-0">🕒 Horarios de Atención</h2>
              <button 
                className="btn btn-light btn-sm"
                onClick={() => setShowForm(true)}
              >
                ✏️ Editar
              </button>
            </div>
            <div className="card-body">
              <div className="table-responsive">
                <table className="table table-hover">
                  <thead>
                    <tr>
                      <th>Día</th>
                      <th>Horario</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><strong>Lunes a Viernes</strong></td>
                      <td>{horarios?.lunes_viernes || '10:00 - 22:00'}</td>
                    </tr>
                    <tr>
                      <td><strong>Sábado</strong></td>
                      <td>{horarios?.sabado || '10:00 - 00:00'}</td>
                    </tr>
                    <tr>
                      <td><strong>Domingo</strong></td>
                      <td>{horarios?.domingo || '12:00 - 20:00'}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              
              <div className="mt-4 p-3 bg-light rounded">
                <h5 className="h6">📌 Información Importante</h5>
                <ul className="mb-0">
                  <li>Horarios sujetos a cambios en días festivos</li>
                  <li>Última orden 30 minutos antes del cierre</li>
                  <li>Reservas recomendadas los fines de semana</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Formulario Modal */}
      <HorariosForm 
        show={showForm}
        onClose={() => setShowForm(false)}
        onHorariosUpdated={loadHorarios}
        currentHorarios={horarios}
      />
    </div>
  );
}