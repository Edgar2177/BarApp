import { Link } from "react-router-dom";
import { useState, useEffect } from "react";

export default function Navbar() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    console.log("🔍 useEffect ejecutándose - buscando usuario en localStorage");
    const userData = localStorage.getItem('user');
    const authToken = localStorage.getItem('authToken');
    
    console.log("📦 userData from localStorage:", userData);
    console.log("🔑 authToken from localStorage:", authToken);
    
    if (userData) {
      try {
        const parsedUser = JSON.parse(userData);
        console.log("✅ Usuario parseado:", parsedUser);
        setUser(parsedUser);
      } catch (error) {
        console.error("❌ Error parseando userData:", error);
      }
    } else {
      console.log("❌ No se encontró userData en localStorage");
    }
  }, []);

  const handleLogout = () => {
    console.log("🚪 Ejecutando logout...");
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    setUser(null);
    console.log("✅ Logout completado, redirigiendo...");
    window.location.href = '/';
  };

  console.log("🔄 Navbar renderizando, user state:", user);

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
      <div className="container-fluid">
        <Link className="navbar-brand" to="/">🍺 BarApp</Link>
        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav ms-auto">
            <li className="nav-item">
              <Link className="nav-link" to="/">Inicio</Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" to="/menu">Menú</Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" to="/horarios">Horarios</Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" to="/ubicacion">Ubicación</Link>
            </li>
            
            {user ? (
              <>
                <li className="nav-item dropdown">
                  <a className="nav-link dropdown-toggle" href="#" role="button" data-bs-toggle="dropdown">
                    👤 {user.name}
                  </a>
                  <ul className="dropdown-menu dropdown-menu-end">
                    <li>
                      <button 
                        className="dropdown-item text-danger" 
                        onClick={handleLogout}
                      >
                        🚪 Cerrar Sesión
                      </button>
                    </li>
                  </ul>
                </li>
                <li className="nav-item">
                  <span className="nav-link text-warning">(Logueado)</span>
                </li>
              </>
            ) : (
              <li className="nav-item">
                <Link className="nav-link" to="/login">Login</Link>
              </li>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}