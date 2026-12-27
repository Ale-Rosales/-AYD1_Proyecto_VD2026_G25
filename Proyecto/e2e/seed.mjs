import pg from 'pg';
import bcrypt from 'bcryptjs';
if(process.env.E2E_FIXTURE!=='YES'||process.env.NODE_ENV!=='development')throw new Error('Solo se ejecuta en el Compose aislado de E2E');
const url=new URL(process.env.DATABASE_URL);
if(url.pathname!=='/fixhub'||!['database','127.0.0.1','localhost'].includes(url.hostname))throw new Error('Base no autorizada para fixtures');
const db=new pg.Pool({connectionString:url.toString()});
const c=await db.connect();
const password='FixhubE2E12345',hash=await bcrypt.hash(password,12);
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aX1sAAAAASUVORK5CYII=','base64');
try{
 await c.query('BEGIN');
 if((await c.query('SELECT 1 FROM users LIMIT 1')).rowCount)throw new Error('Se requiere base de E2E vacía; no borres una base de trabajo');
 const {rows:[zone]}=await c.query("SELECT id FROM zones WHERE name='Chimaltenango'");
 const {rows:[specialty]}=await c.query("SELECT id FROM specialties WHERE name='Electricidad'");
 async function user(name,role){return (await c.query("INSERT INTO users(email,password_hash,role,email_verified_at) VALUES($1,$2,$3,now()) RETURNING id",[name+'@fixhub.test',hash,role])).rows[0].id;}
 async function client(name){const id=await user(name,'CLIENT');await c.query("INSERT INTO client_profiles(user_id,first_name,last_name,phone,default_address) VALUES($1,$2,'Prueba','55555555','Guatemala')",[id,name]);return id;}
 async function provider(name,display,dpi,approval){const id=await user(name,'PROVIDER');const f=(await c.query("INSERT INTO files(owner_user_id,original_name,mime_type,content) VALUES($1,'foto.png','image/png',$2) RETURNING id",[id,png])).rows[0].id;await c.query("INSERT INTO provider_profiles(user_id,display_name,identification_type,identification_number,phone,photo_file_id,zone_id,specialty_id,approval_status) VALUES($1,$2,'DPI',$3,'55555555',$4,$5,$6,$7)",[id,display,dpi,f,zone.id,specialty.id,approval]);return {id,f};}
 async function item(p,name,kind,cents,stock){return (await c.query('INSERT INTO catalog_items(provider_id,name,description,kind,specialty_id,zone_id,duration_minutes,price_cents,stock,photo_file_id) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING id',[p.id,name,'Datos de prueba',kind,specialty.id,zone.id,kind==='SERVICE'?60:0,cents,stock,p.f])).rows[0].id;}
 async function completed(clientId,p,itemId,name,review){const id=(await c.query("INSERT INTO orders(provider_id,client_id,status,total_cents) VALUES($1,$2,'COMPLETED',10000) RETURNING id",[p.id,clientId])).rows[0].id;await c.query("INSERT INTO order_items(order_id,catalog_item_id,item_name,kind,quantity,unit_price_cents) VALUES($1,$2,$3,'SERVICE',1,10000)",[id,itemId,name]);await c.query('INSERT INTO commissions(order_id,provider_cents,platform_cents) VALUES($1,8500,1500)',[id]);if(review)await c.query("INSERT INTO reviews(order_id,rating,comment) VALUES($1,$2,'Calificación de prueba')",[id,review]);return id;}
 const clients={};for(const name of ['browse','card','wallet','reserve1','reserve2','reviewer','incident','ratings','profile'])clients[name]=await client(name);
 const admin=await user('admin','ADMIN');await c.query("INSERT INTO admin_profiles(user_id,full_name) VALUES($1,'Administrador E2E')",[admin]);
 const primary=await provider('provider','Técnico Demo','1000000000001','APPROVED'), alternate=await provider('alternate','Técnico Alterno','1000000000002','APPROVED'), third=await provider('incidentprovider','Técnico Incidente','1000000000003','APPROVED');
 await provider('pending','Técnico Pendiente','1000000000004','PENDING');
 const service=await item(primary,'Servicio demo','SERVICE',10000,null);await item(primary,'Kit demo','KIT',10000,40);
 const alt=await item(alternate,'Servicio alterno','SERVICE',10000,null),other=await item(third,'Servicio incidente','SERVICE',10000,null);
 await completed(clients.ratings,primary,service,'Servicio demo',5);await completed(clients.ratings,alternate,alt,'Servicio alterno',4);await completed(clients.ratings,third,other,'Servicio incidente',3);
 await completed(clients.reviewer,alternate,alt,'Servicio alterno',null);await completed(clients.incident,third,other,'Servicio incidente',null);
 await c.query("INSERT INTO coupons(provider_id,code,discount_percent,starts_on,ends_on) VALUES($1,'DEMO15',15,(now() AT TIME ZONE 'America/Guatemala')::date-1,(now() AT TIME ZONE 'America/Guatemala')::date+30)",[primary.id]);
 await c.query('COMMIT');console.log('Fixtures E2E creados en base aislada.');
}catch(e){await c.query('ROLLBACK');throw e;}finally{c.release();await db.end();}
