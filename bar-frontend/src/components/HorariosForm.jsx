import React, { useState } from 'react';
import { horariosService } from '../services/horariosService';
import Swal from 'sweetalert2';

const HorariosForm = ({ show, onClose, onHorariosUpdated, currentHorarios }) => {
  const [formData, setFormData] = useState({
    lunes_viernes: currentHorarios?.lunes_viernes || '10:00 - 22:00',
    sabado: currentHorarios?.sabado || '10:00 - 00:00',
    domingo: currentHorarios?.domingo || '12:00 - 20:00'
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validación básica de formato (puedes mejorarla)
    const horarioRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]\s*-\s*([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
    
    if (!horarioRegex.test(formData.lunes_viernes.replace(/\s/g, '')) ||
        !horarioRegex.test(formData.sabado.replace(/\s/g, '')) ||
        !horarioRegex.test(formData.domingo.replace(/\s/g, ''))) {
      Swal.fire('Error', 'Formato de horario inválido. Usa: HH:MM - HH:MM', 'error');
      return;
    }

    setLoading(true);
    
    try {
      await horariosService.updateHorarios(formData);
      
      Swal.fire('¡Éxito!', 'Horarios actualizados correctamente', 'success');
      onHorariosUpdated(); // Recargar los horarios
      onClose(); // Cerrar el modal
    } catch (error) {
      Swal.fire('Error', error.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  if (!show) return null;

  return (
    <div className="modal show d-block" style={{backgroundColor: 'rgba(0,0,0,0.5)'}}>
      <div className="modal-dialog">
        <div className="modal-content">
          <div className="modal-header bg-warning text-dark">
            <h5 className="modal-title">🕒 Editar Horarios de Atención</h5>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>
          <div className="modal-body">
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label fw-bold">Lunes a Viernes *</label>
                <input 
                  type="text" 
                  className="form-control" 
                  name="lunes_viernes"
                  value={formData.lunes_viernes}
                  onChange={handleChange}
                  placeholder="Ej: 10:00 - 22:00"
                  required 
                />
                <div className="form-text">Formato: HH:MM - HH:MM</div>
              </div>
              
              <div className="mb-3">
                <label className="form-label fw-bold">Sábado *</label>
                <input 
                  type="text" 
                  className="form-control" 
                  name="sabado"
                  value={formData.sabado}
                  onChange={handleChange}
                  placeholder="Ej: 10:00 - 00:00"
                  required 
                />
              </div>
              
              <div className="mb-3">
                <label className="form-label fw-bold">Domingo *</label>
                <input 
                  type="text" 
                  className="form-control" 
                  name="domingo"
                  value={formData.domingo}
                  onChange={handleChange}
                  placeholder="Ej: 12:00 - 20:00"
                  required 
                />
              </div>

              <div className="alert alert-info">
                <small>
                  💡 <strong>Tip:</strong> Usa formato 24 horas. Para medianoche usa "00:00"
                </small>
              </div>
            </form>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancelar
            </button>
            <button 
              type="button" 
              className="btn btn-warning" 
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                  Actualizando...
                </>
              ) : (
                '💾 Guardar Horarios'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HorariosForm;