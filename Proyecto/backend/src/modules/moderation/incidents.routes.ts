import type { FastifyInstance } from 'fastify';
import { requireRole } from '../auth/auth.guard.js';
import { fail,field,uuid } from '../auth/auth.validation.js';
import { multipart } from '../auth/auth.upload.js';
import { transaction } from '../auth/auth.db.js';
export async function clientIncidentRoutes(app:FastifyInstance) {
 const guard={preHandler:requireRole('CLIENT')};
 app.get('/api/v1/client/incidents/orders',guard,async req=>{
   const {rows}=await app.db.query(`SELECT o.id,o.created_at,p.display_name AS provider,coalesce((SELECT string_agg(item_name,', ') FROM order_items WHERE order_id=o.id),'Orden') AS items FROM orders o JOIN provider_profiles p ON p.user_id=o.provider_id WHERE o.client_id=$1 ORDER BY o.created_at DESC LIMIT 100`,[req.authUser.id]);
   return {items:rows};
 });
app.get('/api/v1/client/incidents',guard,async req=>{
   const {rows}=await app.db.query(`SELECT i.id,i.order_id,i.description,i.status,i.created_at,i.updated_at,coalesce((SELECT json_agg(e.file_id) FROM incident_evidence e WHERE e.incident_id=i.id),'[]'::json) AS evidence FROM incidents i JOIN orders o ON o.id=i.order_id WHERE o.client_id=$1 ORDER BY i.created_at DESC`,[req.authUser.id]);return {items:rows};
 });
 app.post('/api/v1/client/incidents',guard,async(req,reply)=>{
   const {fields,photo}=await multipart(req);if(!photo)fail(400,'Adjunta una imagen de evidencia');
   const order=uuid(fields.orderId),description=field(fields,'description',2000);
   const id=await transaction(app.db,async c=>{
     if(!(await c.query('SELECT 1 FROM orders WHERE id=$1 AND client_id=$2',[order,req.authUser.id])).rowCount)fail(404,'Orden no encontrada');
     const {rows:[i]}=await c.query('INSERT INTO incidents(order_id,description) VALUES($1,$2) RETURNING id',[order,description]);
     const {rows:[f]}=await c.query('INSERT INTO files(owner_user_id,original_name,mime_type,content) VALUES($1,$2,$3,$4) RETURNING id',[req.authUser.id,photo.name,photo.mime,photo.content]);
     await c.query('INSERT INTO incident_evidence(incident_id,file_id) VALUES($1,$2)',[i.id,f.id]);return i.id;
   });return reply.code(201).send({id});
});
 for(const role of ['CLIENT','ADMIN'] as const) {
   app.get('/api/v1/'+role.toLowerCase()+'/incidents/:id/evidence/:file',{preHandler:requireRole(role)},async(req,reply)=>{
     const p=req.params as {id:string;file:string};
     const {rows:[f]}=await app.db.query(`SELECT f.mime_type,f.content FROM incident_evidence e JOIN files f ON f.id=e.file_id JOIN incidents i ON i.id=e.incident_id JOIN orders o ON o.id=i.order_id WHERE e.incident_id=$1 AND e.file_id=$2 AND ($3::boolean OR o.client_id=$4)`,[uuid(p.id),uuid(p.file),role==='ADMIN',req.authUser.id]);
     if(!f)fail(404,'Evidencia no encontrada');return reply.type(f.mime_type).header('X-Content-Type-Options','nosniff').header('Cache-Control','private, no-store').send(f.content);
   });
 }
}
