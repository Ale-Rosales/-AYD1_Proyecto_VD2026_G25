import { Link, Route, Routes } from 'react-router-dom';
import { HealthPage } from '../features/health/HealthPage';

export function App() {
  return (
    <>
      <header className="site-header">
        <Link to="/" className="brand">FIXHUB</Link>
        <span>Servicios técnicos y mantenimiento</span>
      </header>
      <main className="container">
        <Routes>
          <Route path="/" element={<HealthPage />} />
          <Route path="*" element={<section><h1>Página no encontrada</h1><Link to="/">Volver al inicio</Link></section>} />
        </Routes>
      </main>
    </>
  );
}
