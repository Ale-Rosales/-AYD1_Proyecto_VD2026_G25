import type { FastifyInstance } from 'fastify';
import { requireRole } from '../auth/auth.guard.js';
import { fail,field,object } from '../auth/auth.validation.js';
import { transaction } from '../auth/auth.db.js';
export async function clientProfileRoutes(app:FastifyInstance) {
 const guard={preHandler:requireRole('CLIENT')};
 app.get('/api/v1/client/profile',guard,async req=>{
   const {rows:[u]}=await app.db.query('SELECT u.email,c.first_name,c.last_name,c.phone,c.default_address FROM users u JOIN client_profiles c ON c.user_id=u.id WHERE u.id=$1',[req.authUser.id]);if(!u)fail(404,'Perfil no encontrado');return u;
 });

app.patch('/api/v1/client/profile',guard,async req=>{
   const d=object(req.body);if(Object.hasOwn(d,'email'))fail(400,'El correo no se puede modificar');
   await transaction(app.db,async c=>{
     await c.query('UPDATE client_profiles SET first_name=$2,last_name=$3,phone=$4,default_address=$5 WHERE user_id=$1',[req.authUser.id,field(d,'firstName',100),field(d,'lastName',100),field(d,'phone',30),field(d,'address',500,true)||null]);
     await c.query('UPDATE users SET updated_at=now() WHERE id=$1',[req.authUser.id]);
   });return {ok:true};
 });
}
