import type { FastifyRequest } from 'fastify';
import { createHash } from 'node:crypto';
import { restrictionMessage } from '../moderation/moderation.rules.js';
const constrainedLogin={config:{rateLimit:{max:10,timeWindow:'1 minute',hook:'preHandler' as const,keyGenerator:(req:FastifyRequest)=>{
 const body=req.body as {email?:unknown}|undefined;
 const address=typeof body?.email==='string'?body.email.trim().toLowerCase().slice(0,254):'';
 return address?'login:'+createHash('sha256').update(address).digest('hex'):'login:invalid:'+req.ip;
}}}};
import type { FastifyInstance } from 'fastify';
import { comparePassword,email, fail,field,object,uuid } from './auth.validation.js';
import { multipart } from './auth.upload.js';
import { registerClient,registerProvider } from './auth.registration.js';
import { consumeToken,issueToken } from './auth.tokens.js';
import { createSession,cookieName,cookieOptions } from './auth.session.js';
import { requireAuth } from './auth.guard.js';
const constrained={config:{rateLimit:{max:10,timeWindow:'1 minute'}}};
export async function authRoutes(app:FastifyInstance) {
 app.post('/api/v1/auth/register/client',constrained,async(req,reply)=>{
  const user=await registerClient(app.db,object(req.body));
  return reply.code(201).send({state:'NEED_EMAIL',...await issueToken(app.db,user.id,'EMAIL')});
 });
 app.post('/api/v1/auth/register/provider',constrained,async(req,reply)=>{
  const {fields,photo}=await multipart(req);const user=await registerProvider(app.db,fields,photo);
  return reply.code(201).send({state:'NEED_EMAIL',...await issueToken(app.db,user.id,'EMAIL')});
 });
app.post('/api/v1/auth/login',constrainedLogin,async(req,reply)=>{
  const data=object(req.body), mail=email(data), pass=data.password;
  if(typeof pass!=='string'||Buffer.byteLength(pass)>72)fail(400,'Credenciales inválidas');
  const {rows:[u]}=await app.db.query(`SELECT u.id,u.role,u.password_hash,u.account_status,u.restriction_reason,u.suspended_until,u.email_verified_at,p.approval_status,p.approval_reason FROM users u LEFT JOIN provider_profiles p ON p.user_id=u.id WHERE u.email=$1`,[mail]);
  if(!u||!await comparePassword(pass,u.password_hash))fail(401,'Credenciales inválidas');
  if(u.account_status==='SUSPENDED'&&u.suspended_until&&new Date(u.suspended_until)<=new Date()){
 const {rows:[active]}=await app.db.query("UPDATE users SET account_status='ACTIVE',restriction_reason=NULL,suspended_until=NULL,updated_at=now() WHERE id=$1 AND account_status='SUSPENDED' AND suspended_until<=now() RETURNING id",[u.id]);
 if(active)u.account_status='ACTIVE';
}
if(u.account_status!=='ACTIVE')fail(403,restrictionMessage(u.account_status,u.restriction_reason,u.suspended_until?new Date(u.suspended_until):null));

  if(!u.email_verified_at)return {state:'NEED_EMAIL',...await issueToken(app.db,u.id,'EMAIL')};
  if(u.role==='PROVIDER'&&u.approval_status!=='APPROVED')return {state:u.approval_status,message:u.approval_reason??'Tu solicitud está en revisión'};
  if(u.role==='ADMIN')return {state:'NEED_2FA',...await issueToken(app.db,u.id,'ADMIN_2FA')};
  await createSession(app,reply,u.id);return {state:'AUTHENTICATED',role:u.role};
 });
 app.post('/api/v1/auth/resend-verification',constrained,async(req)=>{
  const id=uuid(object(req.body).challengeId);
  const {rows:[t]}=await app.db.query("SELECT user_id FROM verification_tokens WHERE id=$1 AND purpose='EMAIL' AND used_at IS NULL",[id]);
  if(!t)fail(400,'Inicia sesión para solicitar otro código');
  return {state:'NEED_EMAIL',...await issueToken(app.db,t.user_id,'EMAIL')};
 });
app.post('/api/v1/auth/verify-email',constrained,async(req)=>{
  const d=object(req.body);await consumeToken(app.db,uuid(d.challengeId),'EMAIL',field(d,'code',6));return {state:'VERIFIED'};
 });
 app.post('/api/v1/auth/verify-2fa',constrained,async(req,reply)=>{
  const d=object(req.body),u=await consumeToken(app.db,uuid(d.challengeId),'ADMIN_2FA',field(d,'code',6));
  if(u.role!=='ADMIN')fail(403,'No autorizado');await createSession(app,reply,u.id);return {state:'AUTHENTICATED',role:'ADMIN'};
 });
 app.get('/api/v1/auth/me',{preHandler:requireAuth},async(req)=>req.authUser);
 app.post('/api/v1/auth/logout',{preHandler:requireAuth},async(req,reply)=>{
  await app.db.query('UPDATE sessions SET revoked_at=now() WHERE id=$1',[req.sessionId]);reply.clearCookie(cookieName,cookieOptions);return reply.code(204).send();
 });
}
