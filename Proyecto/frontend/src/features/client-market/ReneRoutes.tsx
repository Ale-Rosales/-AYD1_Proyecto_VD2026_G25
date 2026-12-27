import { Route } from 'react-router-dom';
import { Screen } from '../sprint2/ui';
export const renePages=<><Route path="/client/catalog" element={<Screen role="CLIENT" title="Catálogo"><p>Módulo en desarrollo.</p></Screen>}/><Route path="/client/orders" element={<Screen role="CLIENT" title="Órdenes"><p>Módulo en desarrollo.</p></Screen>}/></>;
