import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div className="container text-center py-5">
      <h1 className="display-4">Bienvenido a BarApp 🍹</h1>
      <p className="lead">Explora nuestro menú, horarios, ubicación y más en una experiencia digital.</p>
      <img 
        src="https://picsum.photos/600/300" 
        alt="Imagen del bar" 
        className="img-fluid rounded shadow my-3"
      />
      <div className="mt-4">
        <h3>¿Qué quieres hacer?</h3>
        <div className="d-flex justify-content-center mt-4">
          <Link to="/menu" className="btn btn-primary mx-2">Ver Menú</Link>
          <Link to="/horarios" className="btn btn-success mx-2">Ver Horarios</Link>
          <Link to="/ubicacion" className="btn btn-info mx-2">Ver Ubicación</Link>
        </div>
      </div>
    </div>
  );
}
