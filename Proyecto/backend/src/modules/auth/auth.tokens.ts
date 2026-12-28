import type { Pool } from 'pg';
import { randomUUID } from 'node:crypto';
import { transaction } from './auth.db.js';
import { digest, fail, makeCode, ttlSeconds, validToken, type Purpose } from './auth.validation.js';
import { sendMail } from './auth.mail.js';
function secret():string { const value=process.env.JWT_SECRET;if(!value||value.length<32)throw new Error('JWT_SECRET inválido');return value; }
export async function issueToken(db:Pool,userId:string,purpose:Purpose) {
 const code=makeCode(), id=randomUUID();
 const mail=await transaction(db,async c=>{
   const {rows:[u]}=await c.query('SELECT email,role,email_verified_at,account_status FROM users WHERE id=$1 FOR UPDATE',[userId]);
if(!u||u.account_status!=='ACTIVE'||(purpose==='EMAIL'&&u.email_verified_at)||(purpose==='ADMIN_2FA'&&u.role!=='ADMIN'))fail(403,'No se puede emitir código');
   await c.query('UPDATE verification_tokens SET used_at=now() WHERE user_id=$1 AND purpose=$2 AND used_at IS NULL',[userId,purpose]);
   await c.query("INSERT INTO verification_tokens(id,user_id,purpose,digest,expires_at) VALUES($1,$2,$3,$4,now()+($5::int*interval '1 second'))",[id,userId,purpose,digest(id,purpose,code,secret()),ttlSeconds(purpose)]);
   return u.email as string;
 });
 try {await sendMail(mail,purpose==='EMAIL'?'FIXHUB: verifica tu correo':'FIXHUB: código de acceso administrativo',`Tu código es ${code}. Vigencia: ${ttlSeconds(purpose)/60} minutos. No lo compartas.`);}
 catch { fail(503,'No fue posible enviar el correo; inicia sesión para solicitar otro código'); }
 return {challengeId:id,expiresIn:ttlSeconds(purpose)};
}
export async function consumeToken(db:Pool,id:string,purpose:Purpose,code:string) {
 const result=await transaction(db,async c=>{
   const {rows:[hint]}=await c.query('SELECT user_id FROM verification_tokens WHERE id=$1 AND purpose=$2',[id,purpose]);
   if(!hint)return null;
const {rows:[user]}=await c.query('SELECT id,role,account_status,email_verified_at FROM users WHERE id=$1 FOR UPDATE',[hint.user_id]);
   const {rows:[t]}=await c.query('SELECT * FROM verification_tokens WHERE id=$1 FOR UPDATE',[id]);
   if(!t||!user||user.account_status!=='ACTIVE'||t.used_at||t.attempts>=5||new Date(t.expires_at)<=new Date())return null;
   if(!validToken(t,digest(id,purpose,code,secret()),new Date())) {await c.query('UPDATE verification_tokens SET attempts=attempts+1 WHERE id=$1',[id]);return null;}
   await c.query('UPDATE verification_tokens SET used_at=now() WHERE id=$1',[id]);
   if(purpose==='EMAIL')await c.query('UPDATE users SET email_verified_at=now(),updated_at=now() WHERE id=$1',[user.id]);
   return {id:user.id as string,role:user.role as string};
 });
 if(!result)fail(400,'Código inválido, vencido o utilizado');
 return result;
}
