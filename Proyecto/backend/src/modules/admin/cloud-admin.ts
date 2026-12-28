import { createPool } from '../../database/pool.js';
import { readConfig } from '../../config/env.js';
import { createAdministrator } from './admin.create.js';
const pool=createPool(readConfig().databaseUrl);
try{
 const existing=await pool.query("SELECT 1 FROM users WHERE role='ADMIN' LIMIT 1");
 if(!existing.rowCount){
  const pass=process.env.INIT_ADMIN_PASSWORD;
  await createAdministrator(pool,{email:process.env.INIT_ADMIN_EMAIL,fullName:process.env.INIT_ADMIN_NAME,password:pass,confirmPassword:pass,confirmPasswordAgain:pass},true);
  console.log('Administrador inicial creado');
 }
} catch(error) {
 console.error('No se pudo inicializar administrador:',error instanceof Error?error.message:'Error');
 process.exitCode=1;
} finally{await pool.end();}
