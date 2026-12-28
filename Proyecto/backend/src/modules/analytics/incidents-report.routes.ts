import type { FastifyInstance } from 'fastify';
import { registerReport } from '../sprint2/report.js';
export async function incidentsReportRoutes(app:FastifyInstance) {
 registerReport(app,'incidents',async()=>{
const {rows}=await app.db.query(`SELECT s.status,count(i.id)::int AS total FROM (VALUES ('SUBMITTED'),('IN_REVIEW'),('ACCEPTED'),('REJECTED')) s(status) LEFT JOIN incidents i ON i.status=s.status GROUP BY s.status ORDER BY s.status`);
   const names:Record<string,string>={SUBMITTED:'Enviado',IN_REVIEW:'En revisión',ACCEPTED:'Aceptado',REJECTED:'Rechazado'};
   return {title:'Resumen de incidentes',columns:['Estado','Cantidad'],rows:rows.map(r=>[names[r.status],r.total])};
 });
}
