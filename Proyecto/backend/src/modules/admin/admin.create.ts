import type { Pool } from 'pg';
import { field,email,password,hashPassword,fail } from '../auth/auth.validation.js';
import { transaction } from '../auth/auth.db.js';
export async function createAdministrator(db:Pool,data:Record<string,unknown>,onlyFirst=false){
 const mail=email(data),name=field(data,'fullName'),hash=await hashPassword(password(data));
 return transaction(db,async c=>{
   if(onlyFirst){await c.query('SELECT pg_advisory_xact_lock(201901657)');const {rowCount}=await c.query("SELECT 1 FROM users WHERE role='ADMIN' LIMIT 1");if(rowCount)fail(409,'Ya existe un administrador; utiliza el panel');}
   const {rows:[u]}=await c.query("INSERT INTO users(email,password_hash,role,email_verified_at) VALUES($1,$2,'ADMIN',now()) RETURNING id,email",[mail,hash]);
   await c.query('INSERT INTO admin_profiles(user_id,full_name) VALUES($1,$2)',[u.id,name]);return u;
 });
}
