import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null
    };
  }

  static getDerivedStateFromError(error) {
    // Actualiza el estado para que el siguiente renderizado muestre la UI de respaldo
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    // Puedes registrar el error en un servicio de reporte de errores
    console.error('Error capturado por ErrorBoundary:', error, errorInfo);
    
    this.setState({
      error: error,
      errorInfo: errorInfo
    });
  }

  handleRetry = () => {
    // Reiniciar el estado para intentar nuevamente
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null
    });
  };

  handleGoHome = () => {
    // Redirigir a la página de inicio
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      // UI de respaldo
      return (
        <div className="container py-5">
          <div className="row justify-content-center">
            <div className="col-md-8 col-lg-6 text-center">
              <div className="card shadow-lg border-0">
                <div className="card-body p-5">
                  {/* Icono de error */}
                  <div className="mb-4">
                    <svg 
                      width="80" 
                      height="80" 
                      viewBox="0 0 24 24" 
                      fill="none" 
                      stroke="#dc3545" 
                      strokeWidth="2" 
                      className="text-danger"
                    >
                      <circle cx="12" cy="12" r="10"></circle>
                      <line x1="15" y1="9" x2="9" y2="15"></line>
                      <line x1="9" y1="9" x2="15" y2="15"></line>
                    </svg>
                  </div>
                  
                  <h2 className="text-danger mb-3">¡Oops! Algo salió mal</h2>
                  
                  <p className="text-muted mb-4">
                    Ha ocurrido un error inesperado. Por favor, intenta nuevamente.
                  </p>

                  {/* Solo mostrar detalles en desarrollo */}
                  {process.env.NODE_ENV === 'development' && this.state.error && (
                    <details className="mb-4 text-start">
                      <summary className="btn btn-outline-secondary btn-sm">
                        Detalles del error (Desarrollo)
                      </summary>
                      <div className="mt-2 p-3 bg-light rounded">
                        <code className="text-danger small">
                          {this.state.error && this.state.error.toString()}
                        </code>
                        <br />
                        <code className="text-muted small">
                          {this.state.errorInfo.componentStack}
                        </code>
                      </div>
                    </details>
                  )}

                  {/* Botones de acción */}
                  <div className="d-grid gap-2 d-md-flex justify-content-center">
                    <button 
                      onClick={this.handleRetry}
                      className="btn btn-primary me-md-2"
                    >
                      <i className="bi bi-arrow-clockwise me-2"></i>
                      Intentar nuevamente
                    </button>
                    
                    <button 
                      onClick={this.handleGoHome}
                      className="btn btn-outline-secondary"
                    >
                      <i className="bi bi-house me-2"></i>
                      Volver al inicio
                    </button>
                  </div>

                  {/* Información de contacto */}
                  <div className="mt-4 pt-3 border-top">
                    <small className="text-muted">
                      Si el problema persiste, contacta al soporte técnico.
                    </small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    // Si no hay error, renderizar los children normalmente
    return this.props.children;
  }
}

export default ErrorBoundary;