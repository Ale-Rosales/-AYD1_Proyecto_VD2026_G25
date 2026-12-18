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
export async function userRoutes(app:FastifyInstance){
 app.get('/api/v1/admin/users',auth,async(req)=>{
  const q=object(req.query??{}),role=typeof q.role==='string'?q.role:'',search=typeof q.search==='string'?q.search.trim().slice(0,120):'';
  const page=Number(q.page??1),limit=Number(q.limit??20);
  if(!Number.isSafeInteger(page)||page<1||page>100000||!Number.isInteger(limit)||limit<1||limit>100||!['','ADMIN','CLIENT','PROVIDER'].includes(role))fail(400,'Filtros inválidos');
  const base=`FROM users u LEFT JOIN client_profiles c ON c.user_id=u.id LEFT JOIN provider_profiles p ON p.user_id=u.id LEFT JOIN admin_profiles a ON a.user_id=u.id WHERE ($1='' OR u.role=$1) AND ($2='' OR concat_ws(' ',u.email,c.first_name,c.last_name,p.display_name,a.full_name) ILIKE '%'||$2||'%')`;
  const {rows}=await app.db.query(`SELECT u.id,u.email,u.role,u.account_status,u.email_verified_at,p.approval_status,c.first_name,c.last_name,c.default_address,coalesce(c.phone,p.phone) AS phone,p.display_name,a.full_name ${base} ORDER BY u.created_at DESC,u.id LIMIT $3 OFFSET $4`,[role,search,limit,(page-1)*limit]);
  const {rows:[count]}=await app.db.query(`SELECT count(*) AS total ${base}`,[role,search]);return {items:rows,page,limit,total:Number(count.total)};
 });
app.patch('/api/v1/admin/users/:id',auth,async(req)=>{
  const id=uuid((req.params as {id:string}).id),data=object(req.body);
  await transaction(app.db,async c=>{
   const {rows:[u]}=await c.query('SELECT role FROM users WHERE id=$1 FOR UPDATE',[id]);if(!u)fail(404,'Usuario no encontrado');
   if(u.role==='CLIENT')await c.query('UPDATE client_profiles SET first_name=$2,last_name=$3,phone=$4,default_address=$5 WHERE user_id=$1',[id,field(data,'firstName',100),field(data,'lastName',100),field(data,'phone',30),field(data,'address',500,true)||null]);
   else if(u.role==='PROVIDER')await c.query('UPDATE provider_profiles SET display_name=$2,phone=$3 WHERE user_id=$1',[id,field(data,'displayName'),field(data,'phone',30)]);
   else await c.query('UPDATE admin_profiles SET full_name=$2 WHERE user_id=$1',[id,field(data,'fullName')]);
   await c.query('UPDATE users SET updated_at=now() WHERE id=$1',[id]);
  });return {ok:true};
 });
}

import { createAdministrator } from './admin.create.js';
export async function administratorRoutes(app:FastifyInstance){
 app.post('/api/v1/admin/administrators',auth,async(req,reply)=>reply.code(201).send(await createAdministrator(app.db,object(req.body))));
}

import { createAdministrator } from './admin.create.js';
export async function administratorRoutes(app:FastifyInstance){
 app.post('/api/v1/admin/administrators',auth,async(req,reply)=>reply.code(201).send(await createAdministrator(app.db,object(req.body))));
}

import { createAdministrator } from './admin.create.js';
export async function administratorRoutes(app:FastifyInstance){
 app.post('/api/v1/admin/administrators',auth,async(req,reply)=>reply.code(201).send(await createAdministrator(app.db,object(req.body))));
}
