import React, { useState, useEffect } from 'react';
import { authService } from '../services/authService';
import Swal from 'sweetalert2';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [name, setName] = useState('');
  
  const navigate = useNavigate();

  // Verificar si ya está autenticado
  useEffect(() => {
    if (authService.isAuthenticated()) {
      navigate('/');
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!email || !password) {
      Swal.fire('Error', 'Por favor llena todos los campos', 'error');
      return;
    }

    if (!isLoginMode && !name) {
      Swal.fire('Error', 'Por favor ingresa tu nombre', 'error');
      return;
    }

    setIsLoading(true);

    try {
      if (isLoginMode) {
        // Login
        const result = await authService.login(email, password);
        if (result.success) {
          Swal.fire('¡Bienvenido!', `Hola ${result.user.name}`, 'success');
          navigate('/');
        }
      } else {
        // Registro
        const result = await authService.register({ name, email, password });
        if (result.success) {
          Swal.fire('¡Registro exitoso!', `Bienvenido ${result.name}`, 'success');
          setIsLoginMode(true); // Cambiar a modo login
          setEmail('');
          setPassword('');
          setName('');
        }
      }
    } catch (err) {
      Swal.fire('Error', err.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const toggleMode = () => {
    setIsLoginMode(!isLoginMode);
    setEmail('');
    setPassword('');
    setName('');
  };

  return (
    <div className="container py-5" style={{ maxWidth: '400px' }}>
      <div className="card shadow">
        <div className="card-body p-4">
          <h2 className="mb-4 text-center">
            {isLoginMode ? 'Iniciar Sesión' : 'Registrarse'}
          </h2>
          
          <form onSubmit={handleSubmit}>
            {!isLoginMode && (
              <div className="mb-3">
                <label htmlFor="name" className="form-label">Nombre completo</label>
                <input
                  type="text"
                  className="form-control"
                  id="name"
                  placeholder="Tu nombre"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={isLoading}
                />
              </div>
            )}
            
            <div className="mb-3">
              <label htmlFor="email" className="form-label">Correo electrónico</label>
              <input
                type="email"
                className="form-control"
                id="email"
                placeholder="correo@ejemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
              />
            </div>
            
            <div className="mb-3">
              <label htmlFor="password" className="form-label">Contraseña</label>
              <input
                type="password"
                className="form-control"
                id="password"
                placeholder="Tu contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
              />
            </div>
            
            <button 
              type="submit" 
              className="btn btn-primary w-100 mb-3"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                  {isLoginMode ? 'Iniciando sesión...' : 'Registrando...'}
                </>
              ) : (
                isLoginMode ? 'Entrar' : 'Registrarse'
              )}
            </button>
          </form>
          
          <div className="text-center">
            <button 
              type="button" 
              className="btn btn-link p-0"
              onClick={toggleMode}
              disabled={isLoading}
            >
              {isLoginMode 
                ? '¿No tienes cuenta? Regístrate aquí' 
                : '¿Ya tienes cuenta? Inicia sesión aquí'
              }
            </button>
          </div>

          {/* Información de prueba */}
          <div className="mt-4 p-3 bg-light rounded">
            <small className="text-muted">
              <strong>Para probar:</strong><br/>
              • Registra un nuevo usuario o usa uno existente<br/>
              • La autenticación es real con el backend
            </small>
          </div>
        </div>
      </div>
    </div>
  );
}