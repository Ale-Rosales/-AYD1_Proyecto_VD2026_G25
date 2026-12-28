import type { FastifyInstance } from 'fastify';
import { registerReport } from '../sprint2/report.js';
export async function usersReportRoutes(app:FastifyInstance) {
 registerReport(app,'users',async()=>{
const {rows:[u]}=await app.db.query(`SELECT count(*) FILTER(WHERE role='CLIENT' AND email_verified_at IS NOT NULL)::int AS verified,count(*) FILTER(WHERE role='CLIENT')::int AS clients,count(*) FILTER(WHERE role='ADMIN')::int AS admins,count(*) FILTER(WHERE account_status='BANNED')::int AS banned,count(*) FILTER(WHERE account_status='SUSPENDED' AND (suspended_until IS NULL OR suspended_until>now()))::int AS suspended FROM users`);
   const {rows:[p]}=await app.db.query(`SELECT count(*)::int AS requested,count(*) FILTER(WHERE approval_status='PENDING')::int AS pending,count(*) FILTER(WHERE approval_status='APPROVED')::int AS approved,count(*) FILTER(WHERE approval_status='REJECTED')::int AS rejected FROM provider_profiles`);
return {title:'Registro y estado de usuarios',columns:['Indicador','Cantidad'],rows:[['Clientes registrados',u.clients],['Clientes verificados',u.verified],['Administradores',u.admins],['Solicitudes de proveedores',p.requested],['Proveedores pendientes',p.pending],['Proveedores aceptados',p.approved],['Proveedores rechazados',p.rejected],['Usuarios vetados',u.banned],['Usuarios suspendidos',u.suspended]]};
 });
}
