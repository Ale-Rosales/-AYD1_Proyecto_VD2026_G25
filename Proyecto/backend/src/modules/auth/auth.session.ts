import type { FastifyInstance, FastifyReply } from 'fastify';
export const cookieName='fixhub_session';
export const cookieOptions={path:'/',httpOnly:true,sameSite:'lax' as const,secure:process.env.COOKIE_SECURE==='true'};
export async function createSession(app:FastifyInstance,reply:FastifyReply,userId:string) {
 const {rows:[session]}=await app.db.query("INSERT INTO sessions(user_id,expires_at) VALUES($1,now()+interval '8 hours') RETURNING id",[userId]);
 reply.setCookie(cookieName,app.jwt.sign({sid:session.id},{expiresIn:'8h'}),{...cookieOptions,maxAge:28800});
}
