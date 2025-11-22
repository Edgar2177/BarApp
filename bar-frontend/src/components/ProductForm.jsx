import React, { useState } from 'react';
import { menuService } from '../services/menuService';
import Swal from 'sweetalert2';

const ProductForm = ({ show, onClose, onProductAdded }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: 'bebidas',
    image: ''
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validación básica
    if (!formData.name.trim() || !formData.price) {
      Swal.fire('Error', 'Nombre y precio son obligatorios', 'error');
      return;
    }

    setLoading(true);
    
    try {
      // Preparar datos para enviar
      const productData = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        price: parseFloat(formData.price),
        category: formData.category,
        image: formData.image.trim()
      };

      await menuService.addMenuItem(productData);
      
      Swal.fire('¡Éxito!', 'Producto agregado correctamente', 'success');
      onProductAdded(); // Recargar la lista
      onClose(); // Cerrar el modal
      
      // Resetear formulario
      setFormData({
        name: '',
        description: '',
        price: '',
        category: 'bebidas',
        image: ''
      });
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
      <div className="modal-dialog modal-lg">
        <div className="modal-content">
          <div className="modal-header bg-primary text-white">
            <h5 className="modal-title">🍸 Agregar Nuevo Producto al Menú</h5>
            <button type="button" className="btn-close btn-close-white" onClick={onClose}></button>
          </div>
          <div className="modal-body">
            <form onSubmit={handleSubmit}>
              <div className="row">
                <div className="col-md-6 mb-3">
                  <label className="form-label fw-bold">Nombre del Producto *</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Ej: Margarita Clásica"
                    required 
                  />
                </div>
                
                <div className="col-md-6 mb-3">
                  <label className="form-label fw-bold">Categoría *</label>
                  <select 
                    className="form-select" 
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                  >
                    <option value="bebidas">🍺 Bebidas</option>
                    <option value="comidas">🍔 Comidas</option>
                    <option value="postres">🍰 Postres</option>
                    <option value="cocteles">🍹 Cocteles</option>
                    <option value="aperitivos">🥨 Aperitivos</option>
                  </select>
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label fw-bold">Descripción</label>
                <textarea 
                  className="form-control" 
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows="3"
                  placeholder="Describe el producto, ingredientes, etc..."
                ></textarea>
              </div>
              
              <div className="row">
                <div className="col-md-6 mb-3">
                  <label className="form-label fw-bold">Precio ($) *</label>
                  <input 
                    type="number" 
                    className="form-control" 
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    required 
                  />
                </div>
                
                <div className="col-md-6 mb-3">
                  <label className="form-label fw-bold">URL de Imagen</label>
                  <input 
                    type="url" 
                    className="form-control" 
                    name="image"
                    value={formData.image}
                    onChange={handleChange}
                    placeholder="https://ejemplo.com/imagen.jpg"
                  />
                </div>
              </div>
            </form>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancelar
            </button>
            <button 
              type="button" 
              className="btn btn-success" 
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                  Agregando...
                </>
              ) : (
                '➕ Agregar Producto'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductForm;