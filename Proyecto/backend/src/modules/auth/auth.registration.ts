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
import type { ImageFile } from './auth.upload.js';
export async function registerProvider(db:Pool,data:Record<string,unknown>,photo:ImageFile|undefined) {
 if(!photo)fail(400,'Fotografía obligatoria');
 const mail=email(data), name=field(data,'displayName'), phone=field(data,'phone',30), kind=field(data,'identificationType',3), id=field(data,'identificationNumber',30), zone=positiveId(data.zoneId), specialty=positiveId(data.specialtyId);
 if(!['DPI','NIT'].includes(kind)||!/^[-0-9kK]+$/.test(id)||(kind==='DPI'&&!/^\d{13}$/.test(id))) fail(400,'Identificación inválida');
 const hash=await hashPassword(password(data));
 return transaction(db,async c=>{
   const {rows:[user]}=await c.query("INSERT INTO users(email,password_hash,role) VALUES($1,$2,'PROVIDER') RETURNING id,email",[mail,hash]);
   const {rows:[file]}=await c.query('INSERT INTO files(owner_user_id,original_name,mime_type,content) VALUES($1,$2,$3,$4) RETURNING id',[user.id,photo.name,photo.mime,photo.content]);
   await c.query('INSERT INTO provider_profiles(user_id,display_name,identification_type,identification_number,phone,photo_file_id,zone_id,specialty_id) VALUES($1,$2,$3,$4,$5,$6,$7,$8)',[user.id,name,kind,id.toUpperCase(),phone,file.id,zone,specialty]);
   return user as {id:string;email:string};
 });
}
