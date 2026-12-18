import { createPool } from '../../database/pool.js';
import { readConfig } from '../../config/env.js';
import { createAdministrator } from './admin.create.js';
const pool=createPool(readConfig().databaseUrl);
try{const pass=process.env.INIT_ADMIN_PASSWORD;const result=await createAdministrator(pool,{email:process.env.INIT_ADMIN_EMAIL,fullName:process.env.INIT_ADMIN_NAME,password:pass,confirmPassword:pass,confirmPasswordAgain:pass},true);console.log('Administrador inicial creado:',result.email);}catch(error){console.error(error instanceof Error?error.message:'Error');process.exitCode=1;}finally{await pool.end();}
