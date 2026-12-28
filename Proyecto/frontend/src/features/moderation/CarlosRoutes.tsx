import { Route } from 'react-router-dom';
import { ProfilePage } from './ProfilePage';
import { IncidentsPage } from './IncidentsPage';
import { ModerationPage } from './ModerationPage';
import { AdminCatalogPage } from './AdminCatalogPage';
import { AdminReportsPage } from '../analytics/AdminReportsPage';
export const carlosPages=<><Route path="/client/profile" element={<ProfilePage/>}/><Route path="/client/incidents" element={<IncidentsPage/>}/><Route path="/admin/moderation" element={<ModerationPage/>}/><Route path="/admin/catalog" element={<AdminCatalogPage/>}/><Route path="/admin/reports" element={<AdminReportsPage/>}/></>;
