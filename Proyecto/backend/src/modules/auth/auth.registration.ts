import type { Pool } from 'pg';
import { email, field, hashPassword, password, positiveId, fail } from './auth.validation.js';
import { transaction } from './auth.db.js';
export async function registerClient(db:Pool,data:Record<string,unknown>) {
 const mail=email(data), first=field(data,'firstName',100), last=field(data,'lastName',100), phone=field(data,'phone',30), address=field(data,'address',500,true);
 const hash=await hashPassword(password(data));
 return transaction(db,async c=>{
   const {rows:[user]}=await c.query("INSERT INTO users(email,password_hash,role) VALUES($1,$2,'CLIENT') RETURNING id,email",[mail,hash]);
   await c.query('INSERT INTO client_profiles(user_id,first_name,last_name,phone,default_address) VALUES($1,$2,$3,$4,$5)',[user.id,first,last,phone,address||null]);
   return user as {id:string;email:string};
 });
}
