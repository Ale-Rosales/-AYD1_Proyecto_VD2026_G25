import type { FastifyInstance } from 'fastify';
import { requireRole } from '../auth/auth.guard.js';
import { field,fail,object,uuid,email,password,hashPassword } from '../auth/auth.validation.js';
import { transaction } from '../auth/auth.db.js';
import { sendMail } from '../auth/auth.mail.js';
const auth={preHandler:requireRole('ADMIN')};
export async function approvalRoutes(app:FastifyInstance){
 app.get('/api/v1/admin/providers/pending',auth,async()=>{
  const {rows}=await app.db.query(`SELECT p.user_id AS id,p.display_name,p.identification_type,p.identification_number,p.phone,u.email,u.email_verified_at,p.photo_file_id,z.name AS zone,s.name AS specialty FROM provider_profiles p JOIN users u ON u.id=p.user_id JOIN zones z ON z.id=p.zone_id JOIN specialties s ON s.id=p.specialty_id WHERE p.approval_status='PENDING' ORDER BY u.created_at`);return {items:rows};
 });
 app.get('/api/v1/admin/provider-photo/:id',auth,async(req,reply)=>{
   const id=uuid((req.params as {id:string}).id);const {rows:[f]}=await app.db.query('SELECT f.mime_type,f.content FROM provider_profiles p JOIN files f ON f.id=p.photo_file_id WHERE p.user_id=$1',[id]);if(!f)fail(404,'Fotografía no encontrada');return reply.header('X-Content-Type-Options','nosniff').header('Cache-Control','private, no-store').type(f.mime_type).send(f.content);
 });
for(const decision of ['approve','reject'] as const){app.post(`/api/v1/admin/providers/:id/${decision}`,auth,async(req)=>{
  const id=uuid((req.params as {id:string}).id),reason=decision==='reject'?field(object(req.body),'reason',500):'';
  await transaction(app.db,async c=>{
   const {rows:[p]}=await c.query('SELECT p.approval_status,u.email,u.email_verified_at FROM provider_profiles p JOIN users u ON u.id=p.user_id WHERE p.user_id=$1 FOR UPDATE OF p',[id]);
   if(!p)fail(404,'Proveedor no encontrado');if(p.approval_status!=='PENDING')fail(409,'Solicitud ya resuelta');if(!p.email_verified_at)fail(409,'Correo aún sin verificar');
   await c.query('UPDATE provider_profiles SET approval_status=$2,approval_reason=$3 WHERE user_id=$1',[id,decision==='approve'?'APPROVED':'REJECTED',reason||null]);
   await sendMail(p.email,'FIXHUB: resolución de solicitud',decision==='approve'?'Tu solicitud fue aprobada. Ya puedes iniciar sesión.':`Tu solicitud fue rechazada. Motivo: ${reason}`);
  });return {ok:true};
 });}
}
