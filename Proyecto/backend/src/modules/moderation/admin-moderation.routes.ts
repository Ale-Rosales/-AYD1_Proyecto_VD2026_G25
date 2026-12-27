import type { FastifyInstance } from 'fastify';
import type { PoolClient } from 'pg';
import { requireRole } from '../auth/auth.guard.js';
import { fail,object,uuid } from '../auth/auth.validation.js';
import { transaction } from '../auth/auth.db.js';
import { incidentTransition,sanctionInput } from './moderation.rules.js';
async function applySanction(c:PoolClient,admin:string,target:string,raw:unknown,incident:string|null) {
 const sanction=sanctionInput(raw);
if(admin===target)fail(400,'No puedes sancionar tu propia cuenta');
 const {rows}=await c.query('SELECT id,account_status FROM users WHERE id=ANY($1::uuid[]) ORDER BY id FOR UPDATE',[[admin,target]]);
 if(rows.find(u=>u.id===admin)?.account_status!=='ACTIVE')fail(403,'Administrador sin acceso');
 const u=rows.find(u=>u.id===target);if(!u)fail(404,'Usuario no encontrado');
 if(u.account_status==='BANNED')fail(409,'Este usuario ya está vetado');
 const {rows:[result]}=await c.query(`UPDATE users SET account_status=$2,restriction_reason=$3,suspended_until=CASE WHEN $4::int IS NULL THEN NULL ELSE now()+($4::int*interval '1 day') END,updated_at=now() WHERE id=$1 RETURNING suspended_until`,
[target,sanction.kind==='BAN'?'BANNED':'SUSPENDED',sanction.reason,sanction.days]);
 await c.query('UPDATE sessions SET revoked_at=now() WHERE user_id=$1 AND revoked_at IS NULL',[target]);
 await c.query('UPDATE verification_tokens SET used_at=now() WHERE user_id=$1 AND used_at IS NULL',[target]);
 await c.query('INSERT INTO user_sanctions(user_id,admin_id,incident_id,sanction,reason,until_at) VALUES($1,$2,$3,$4,$5,$6)',[target,admin,incident,sanction.kind,sanction.reason,result.suspended_until]);
}
export async function moderationRoutes(app:FastifyInstance) {
 const guard={preHandler:requireRole('ADMIN')};
 app.get('/api/v1/admin/sanctions/users',guard,async req=>{
   const q=object(req.query??{}),role=typeof q.role==='string'?q.role:'',search=typeof q.search==='string'?q.search.trim().slice(0,120):'',page=Number(q.page??1);
   if(!['','ADMIN','CLIENT','PROVIDER'].includes(role)||!Number.isSafeInteger(page)||page<1||page>100000)fail(400,'Filtro inválido');
   const base="FROM users u WHERE ($1='' OR u.role=$1) AND ($2='' OR u.email ILIKE '%'||$2||'%')";
   const {rows}=await app.db.query(`SELECT id,email,role,CASE WHEN account_status='SUSPENDED' AND suspended_until<=now() THEN 'ACTIVE' ELSE account_status END AS account_status,restriction_reason,suspended_until ${base} ORDER BY email LIMIT 20 OFFSET $3`,[role,search,(page-1)*20]);
const {rows:[count]}=await app.db.query(`SELECT count(*)::int AS total ${base}`,[role,search]);return {items:rows,total:count.total,self:req.authUser.id};
 });
 app.post('/api/v1/admin/sanctions/users/:id',guard,async req=>{
   await transaction(app.db,c=>applySanction(c,req.authUser.id,uuid((req.params as {id:string}).id),req.body,null));return {ok:true};
 });
 app.get('/api/v1/admin/incidents',guard,async req=>{
   const q=object(req.query??{}),status=String(q.status??''),page=Number(q.page??1);
   if(!['','SUBMITTED','IN_REVIEW','ACCEPTED','REJECTED'].includes(status)||!Number.isSafeInteger(page)||page<1||page>100000)fail(400,'Filtro inválido');
const {rows}=await app.db.query(`SELECT i.id,i.order_id,i.description,i.status,i.created_at,p.display_name AS provider_name,o.provider_id,u.email AS client_email,coalesce((SELECT json_agg(e.file_id) FROM incident_evidence e WHERE e.incident_id=i.id),'[]'::json) AS evidence FROM incidents i JOIN orders o ON o.id=i.order_id JOIN provider_profiles p ON p.user_id=o.provider_id JOIN users u ON u.id=o.client_id WHERE ($1='' OR i.status=$1) ORDER BY i.created_at DESC,i.id LIMIT 20 OFFSET $2`,[status,(page-1)*20]);
   const {rows:[count]}=await app.db.query("SELECT count(*)::int AS total FROM incidents WHERE ($1='' OR status=$1)",[status]);return {items:rows,total:count.total};
 });
app.patch('/api/v1/admin/incidents/:id',guard,async req=>{
   const id=uuid((req.params as {id:string}).id),data=object(req.body),next=String(data.status);
   await transaction(app.db,async c=>{
     const {rows:[i]}=await c.query('SELECT i.status,o.provider_id FROM incidents i JOIN orders o ON o.id=i.order_id WHERE i.id=$1 FOR UPDATE OF i',[id]);
     if(!i)fail(404,'Incidente no encontrado');if(!incidentTransition(i.status,next))fail(409,'Transición de estado inválida');
     if(data.sanction){if(next!=='ACCEPTED')fail(400,'Solo aplica sanciones a incidentes aceptados');await applySanction(c,req.authUser.id,i.provider_id,data.sanction,id);}
     await c.query('UPDATE incidents SET status=$2,updated_at=now() WHERE id=$1',[id,next]);
   });return {ok:true};
 });
}
