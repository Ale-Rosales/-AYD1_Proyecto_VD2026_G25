import { expect } from '@playwright/test';
export const password='FixhubE2E12345';
export const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aX1sAAAAASUVORK5CYII=','base64');
export async function mailCode(email,fragment) {
 const origin=process.env.E2E_MAILPIT??'http://localhost:8025';
 let code='';
 await expect.poll(async()=>{
   const response=await fetch(origin+'/api/v1/messages');if(!response.ok)return '';
   const payload=await response.json();
   const m=(payload.messages??[]).find(m=>m.Subject?.includes(fragment)&&m.To?.some(t=>t.Address===email));
   if(!m)return '';
   const detail=await (await fetch(origin+'/api/v1/message/'+m.ID)).json();code=detail.Text?.match(/código es (\d{6})/)?.[1]??'';return code;
 },{timeout:15000}).toMatch(/^\d{6}$/);
 return code;
}
export async function login(page,name,role='client') {
 const email=name+'@fixhub.test';await page.goto('/login');
 await page.getByLabel('Correo electrónico').fill(email);
 await page.getByLabel('Contraseña',{exact:true}).fill(password);
 await page.getByRole('button',{name:'Ingresar',exact:true}).click();
 if(role==='admin'){await expect(page).toHaveURL(/verify-2fa/);await page.getByLabel('Código',{exact:true}).fill(await mailCode(email,'acceso administrativo'));await page.getByRole('button',{name:'Verificar',exact:true}).click();}
 await expect(page).toHaveURL(new RegExp('/'+role+'$'));
}
export async function addKit(page) {
 await page.goto('/client/catalog');
 await page.getByRole('button',{name:'Agregar Kit demo al carrito',exact:true}).click();
 await expect(page.getByText('Agregado al carrito.',{exact:false})).toBeVisible();
}
export async function addService(page,localDate) {
 await page.goto('/client/catalog');
 const card=page.locator('article').filter({has:page.getByRole('heading',{name:'Servicio demo',exact:true})});
 await card.getByLabel('Fecha de cita (hora local)').fill(localDate);
 await card.getByRole('button',{name:'Agregar Servicio demo al carrito',exact:true}).click();
 await expect(card.getByText('Agregado al carrito.',{exact:false})).toBeVisible();
}
export function futureLocal(hours=72) {
 const target=new Date(Date.now()+hours*3600000-6*3600000);
 return target.toISOString().slice(0,16);
}
export async function payWallet(page) {
 await page.goto('/client/cart');
 await page.getByRole('combobox',{name:'Método',exact:true}).selectOption('WALLET');
 await page.getByRole('button',{name:'Confirmar pago'}).click();
 await expect(page.getByText('Pago aprobado.',{exact:false})).toBeVisible();
}
