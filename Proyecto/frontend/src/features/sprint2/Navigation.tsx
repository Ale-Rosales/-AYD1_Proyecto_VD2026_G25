import { Link } from 'react-router-dom';
import { josePages } from '../checkout/JoseRoutes';
import { renePages } from '../client-market/ReneRoutes';
import { carlosPages } from '../moderation/CarlosRoutes';
import { Screen } from './ui';
export function ClientHome(){return <Screen role="CLIENT" title="Cuenta de cliente"><p>Busca servicios y kits, programa citas y consulta tus órdenes.</p><Link to="/client/catalog">Explorar catálogo</Link></Screen>;}
export function AdminMenu(){return <nav className="s2-nav" aria-label="Herramientas administrativas"><Link to="/admin/moderation">Moderación y sanciones</Link><Link to="/admin/catalog">Catálogo general</Link><Link to="/admin/reports">Reportes estadísticos</Link></nav>;}
export const sprint2Pages=<>{josePages}{renePages}{carlosPages}</>;
