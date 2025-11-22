import React, { useState, useEffect } from 'react';
import { menuService } from '../services/menuService';
import ProductForm from '../components/ProductForm';
import Swal from 'sweetalert2';

export default function Menu() {
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [showForm, setShowForm] = useState(false);

  // Cargar menú al montar el componente
  useEffect(() => {
    loadMenu();
  }, []);

  const loadMenu = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await menuService.getMenu(selectedCategory || null);
      setMenuItems(response.products || []);
    } catch (err) {
      setError(err.message);
      Swal.fire('Error', err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  // Recargar menú cuando cambia la categoría
  useEffect(() => {
    if (!loading) {
      loadMenu();
    }
  }, [selectedCategory]);

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
  };

  const categories = [
    { value: '', label: '🍽️ Todas' },
    { value: 'bebidas', label: '🍺 Bebidas' },
    { value: 'comidas', label: '🍔 Comidas' },
    { value: 'postres', label: '🍰 Postres' },
    { value: 'cocteles', label: '🍹 Cocteles' },
    { value: 'aperitivos', label: '🥨 Aperitivos' }
  ];

  // Agrupar productos por categoría para mostrar en secciones
  const groupedProducts = menuItems.reduce((acc, product) => {
    if (!acc[product.category]) {
      acc[product.category] = [];
    }
    acc[product.category].push(product);
    return acc;
  }, {});

  if (loading) {
    return (
      <div className="container py-5">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Cargando menú...</span>
          </div>
          <p className="mt-2">Cargando menú...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-5">
      {/* Header */}
      <div className="row mb-4">
        <div className="col-md-8">
          <h2 className="mb-2">Menú del Bar 🍸</h2>
          <p className="text-muted">
            Explora nuestra selección de bebidas y alimentos
            {selectedCategory && ` - Filtrado por: ${categories.find(cat => cat.value === selectedCategory)?.label}`}
          </p>
        </div>
        <div className="col-md-4 text-end">
          <button 
            className="btn btn-success btn-lg"
            onClick={() => setShowForm(true)}
          >
            ➕ Agregar Producto
          </button>
        </div>
      </div>

      {/* Filtros de categoría */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="btn-group flex-wrap" role="group">
            {categories.map(category => (
              <button
                key={category.value}
                type="button"
                className={`btn ${selectedCategory === category.value ? 'btn-primary' : 'btn-outline-primary'}`}
                onClick={() => handleCategoryChange(category.value)}
              >
                {category.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Mostrar mensaje si no hay productos */}
      {menuItems.length === 0 && !loading && (
        <div className="alert alert-info text-center">
          <h4>📝 No hay productos en el menú</h4>
          <p>Usa el botón "Agregar Producto" para comenzar a llenar tu menú</p>
        </div>
      )}

      {/* Mostrar productos agrupados por categoría SI no hay filtro aplicado */}
      {!selectedCategory && Object.keys(groupedProducts).length > 0 && (
        <div className="row">
          {Object.entries(groupedProducts).map(([category, products]) => (
            <div key={category} className="col-12 mb-5">
              <h3 className="border-bottom pb-2 mb-4">
                {categories.find(cat => cat.value === category)?.label || category}
                <span className="badge bg-secondary ms-2">{products.length}</span>
              </h3>
              <div className="row">
                {products.map((item) => (
                  <div key={item.id} className="col-md-6 col-lg-4 mb-4">
                    <div className="card h-100 shadow-sm">
                      {item.image && (
                        <img 
                          src={item.image} 
                          className="card-img-top" 
                          alt={item.name}
                          style={{ height: '200px', objectFit: 'cover' }}
                          onError={(e) => {
                            e.target.style.display = 'none';
                          }}
                        />
                      )}
                      <div className="card-body d-flex flex-column">
                        <h5 className="card-title">{item.name}</h5>
                        <p className="card-text flex-grow-1">{item.description}</p>
                        <div className="mt-auto">
                          <p className="card-text">
                            <strong className="text-success h4">${item.price}</strong>
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Mostrar productos planos SI hay filtro aplicado */}
      {selectedCategory && menuItems.length > 0 && (
        <div className="row">
          {menuItems.map((item) => (
            <div key={item.id} className="col-md-6 col-lg-4 mb-4">
              <div className="card h-100 shadow-sm">
                {item.image && (
                  <img 
                    src={item.image} 
                    className="card-img-top" 
                    alt={item.name}
                    style={{ height: '200px', objectFit: 'cover' }}
                    onError={(e) => {
                      e.target.style.display = 'none';
                    }}
                  />
                )}
                <div className="card-body d-flex flex-column">
                  <div className="mb-2">
                    <span className="badge bg-primary">{item.category}</span>
                  </div>
                  <h5 className="card-title">{item.name}</h5>
                  <p className="card-text flex-grow-1">{item.description}</p>
                  <div className="mt-auto">
                    <p className="card-text">
                      <strong className="text-success h4">${item.price}</strong>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Mostrar error si hay productos pero también error */}
      {error && menuItems.length > 0 && (
        <div className="alert alert-warning mt-3">
          <small>{error}</small>
        </div>
      )}

      {/* Formulario Modal */}
      <ProductForm 
        show={showForm}
        onClose={() => setShowForm(false)}
        onProductAdded={loadMenu}
      />
    </div>
  );
}