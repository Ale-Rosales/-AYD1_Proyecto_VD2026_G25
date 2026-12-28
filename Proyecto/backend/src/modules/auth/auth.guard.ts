import type { FastifyRequest, FastifyReply } from 'fastify';
import type { AuthenticatedUser, Role } from '../../shared/contracts.js';
import { fail } from './auth.validation.js';
declare module 'fastify' { interface FastifyRequest { authUser: AuthenticatedUser; sessionId: string; } }
export async function requireAuth(request:FastifyRequest,_reply:FastifyReply) {
 let sid:string;
 try { const payload=await request.jwtVerify<{sid:string}>({onlyCookie:true});sid=payload.sid;if(!sid)throw new Error('No sid'); }
 catch {fail(401,'Inicia sesión');}
 const {rows:[u]}=await request.server.db.query(`SELECT u.id,u.role,u.account_status,u.email_verified_at,p.approval_status
 FROM sessions s JOIN users u ON u.id=s.user_id LEFT JOIN provider_profiles p ON p.user_id=u.id
WHERE s.id=$1 AND s.revoked_at IS NULL AND s.expires_at>now()`,[sid]);
 if(!u)fail(401,'Sesión vencida');
 if(u.account_status!=='ACTIVE'||!u.email_verified_at||(u.role==='PROVIDER'&&u.approval_status!=='APPROVED'))fail(403,'Cuenta sin acceso operativo');
 request.authUser={id:u.id,role:u.role};request.sessionId=sid;
}
export function requireRole(...roles:Role[]) {
 return async(request:FastifyRequest,reply:FastifyReply)=>{await requireAuth(request,reply);if(!roles.includes(request.authUser.role))fail(403,'No tienes permiso');};
}
