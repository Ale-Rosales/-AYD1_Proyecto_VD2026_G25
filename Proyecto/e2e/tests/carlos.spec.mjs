import { test,expect } from '@playwright/test';
import { login,mailCode,password,png } from './helpers.mjs';
test('FIX-005/007: registro y verificación real por Mailpit',async({page})=>{
 const email='registro-'+Date.now()+'@fixhub.test';
 await page.goto('/register/client');
 await page.locator('input[name=firstName]').fill('Cliente');await page.locator('input[name=lastName]').fill('E2E');await page.locator('input[name=phone]').fill('55555555');await page.locator('input[name=email]').fill(email);
 for(const name of ['password','confirmPassword','confirmPasswordAgain'])await page.locator('input[name='+name+']').fill(password);
 await page.getByRole('button',{name:'Registrar',exact:true}).click();await expect(page).toHaveURL(/verify-email/);
await page.getByLabel('Código',{exact:true}).fill(await mailCode(email,'verifica tu correo'));await page.getByRole('button',{name:'Verificar',exact:true}).click();await expect(page).toHaveURL(/login/);
 await page.getByLabel('Correo electrónico').fill(email);await page.getByLabel('Contraseña',{exact:true}).fill(password);await page.getByRole('button',{name:'Ingresar'}).click();await expect(page).toHaveURL(/client$/);
});
test('FIX-009/010: 2FA administrativo y aprobación de proveedor',async({page})=>{
 await login(page,'admin','admin');
 const card=page.locator('article').filter({has:page.getByRole('heading',{name:'Técnico Pendiente',exact:true})});
 await card.getByRole('button',{name:'Confirmar resolución'}).click();await expect(card).toHaveCount(0);
await page.getByRole('button',{name:'Cerrar sesión'}).click();await login(page,'pending','provider');
});
test('FIX-033: modificación del perfil sin modificar correo',async({page})=>{
 await login(page,'profile');await page.goto('/client/profile');await page.getByLabel('Nombre',{exact:true}).fill('Perfil actualizado');await expect(page.getByLabel('Correo (no modificable)')).not.toBeEditable();await page.getByRole('button',{name:'Guardar perfil'}).click();await expect(page.getByText('Perfil actualizado',{exact:true})).toBeVisible();await page.reload();await expect(page.getByLabel('Nombre',{exact:true})).toHaveValue('Perfil actualizado');
});
test('FIX-031/034/035: reporte con evidencia, moderación y veto visible',async({page})=>{
 await login(page,'incident');await page.goto('/client/orders');await page.getByRole('link',{name:'Reportar incidente'}).click();await page.getByLabel('Descripción del incidente').fill('Evidencia incidente E2E');await page.locator('input[name=photo]').setInputFiles({name:'foto.png',mimeType:'image/png',buffer:png});await page.getByRole('button',{name:'Enviar incidente'}).click();await expect(page.getByText('Incidente enviado correctamente')).toBeVisible();await page.getByRole('button',{name:'Cerrar sesión'}).click();
 await login(page,'admin','admin');await page.goto('/admin/moderation');const card=page.locator('article').filter({hasText:'Evidencia incidente E2E'});
 await expect(card.getByRole('link',{name:'Ver evidencia'})).toBeVisible();page.once('dialog',d=>d.accept());await card.getByRole('button',{name:'Iniciar revisión'}).click();
 await card.getByLabel('Sanción').selectOption('BAN');await card.getByLabel('Motivo',{exact:true}).fill('Veto por incidente de prueba');page.once('dialog',d=>d.accept());await card.getByRole('button',{name:'Guardar resolución'}).click();await
expect(card.getByText(/Aceptado/)).toBeVisible();await page.getByRole('button',{name:'Cerrar sesión'}).click();
 await page.goto('/login');await page.getByLabel('Correo electrónico').fill('incidentprovider@fixhub.test');await page.getByLabel('Contraseña',{exact:true}).fill(password);await page.getByRole('button',{name:'Ingresar'}).click();await expect(page.getByText('Cuenta vetada. Motivo: Veto por incidente de prueba')).toBeVisible();
});
test('FIX-037–041: cinco informes visuales y cinco PDF autorizados',async({page})=>{
 await login(page,'admin','admin');await page.goto('/admin/reports');
for(const name of ['users','revenue','demand','orders','incidents']){
  await page.getByRole('combobox',{name:'Reporte',exact:true}).selectOption(name);await expect(page.getByRole('link',{name:'Descargar PDF'})).toHaveAttribute('href','/api/v1/admin/reports/'+name+'.pdf');
  const download=page.waitForEvent('download');await page.getByRole('link',{name:'Descargar PDF'}).click();expect((await download).suggestedFilename()).toBe('fixhub-'+name+'.pdf');
  const response=await page.request.get('/api/v1/admin/reports/'+name+'.pdf');expect(response.ok()).toBe(true);expect((await response.body()).subarray(0,8).toString()).toBe('%PDF-1.4');
 }
});
