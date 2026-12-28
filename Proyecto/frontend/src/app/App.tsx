import { ClientHome, sprint2Pages } from '../features/sprint2/Navigation';
import { ReviewsPage } from '../features/agenda/ReviewsPage';
import { AgendaPage } from '../features/agenda/AgendaPage';
import { CatalogPage } from '../features/catalog/CatalogPage';
import { AdminPage } from '../features/admin/AdminPage';
import { Link, Route, Routes } from 'react-router-dom';
import { HealthPage } from '../features/health/HealthPage';
import { Login, Register, Verify, Pending, RoleHome } from '../features/auth/AuthPages';
import { CouponsPage } from '../features/provider/CouponsPage';
import { ProviderReportsPage } from '../features/provider/ProviderReportsPage';

export function App() {
  return (
    <>
      <header className="site-header">
        <Link to="/" className="brand">FIXHUB</Link>
        <span>Servicios técnicos y mantenimiento</span>
      </header>
      <main className="container">
        <Routes>
          <Route path="/" element={<><HealthPage /><p><Link to="/login">Iniciar sesión en FIXHUB</Link></p></>} />
          <Route path="/login" element={<Login />} />
          <Route path="/register/client" element={<Register />} />
          <Route path="/register/provider" element={<Register provider />} />
          <Route path="/verify-email" element={<Verify />} />
          <Route path="/verify-2fa" element={<Verify admin />} />
          <Route path="/pending-approval" element={<Pending />} />
          <Route path="/client" element={<ClientHome />} />
          <Route path="/provider" element={<RoleHome role="PROVIDER" />} />
          <Route path="/provider/catalog" element={<CatalogPage />} />
          <Route path="/provider/agenda" element={<AgendaPage />} />
          <Route path="/provider/reviews" element={<ReviewsPage />} />
          <Route path="/provider/coupons" element={<CouponsPage />} />
          <Route path="/provider/reports" element={<ProviderReportsPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="*" element={<section><h1>Página no encontrada</h1><Link to="/">Volver al inicio</Link></section>} />
          {sprint2Pages}
        </Routes>
      </main>
    </>
  );
}
