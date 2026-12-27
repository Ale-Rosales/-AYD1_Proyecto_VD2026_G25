import { test,expect } from '@playwright/test';
import { addKit,login,payWallet } from './helpers.mjs';
test('FIX-025 y FIX-032: tarjeta inválida, válida y cupón',async({page})=>{
 await login(page,'card');await addKit(page);await page.goto('/client/cart');
 await page.getByLabel('Cupón',{exact:true}).fill('DEMO15');
 await page.getByRole('button',{name:'Aplicar cupón'}).click();
 await expect(page.getByRole('heading',{name:/Total:.*85\.00/})).toBeVisible();
 await page.getByLabel('Titular').fill('Tarjeta simulada');
 await page.getByLabel('Número de tarjeta').fill('4242424242424241');
 await page.getByLabel('Vencimiento (MM/AAAA)').fill('12/2099');
 await page.getByLabel('CVV').fill('123');
 await page.getByRole('button',{name:'Confirmar pago'}).click();
 await expect(page.getByText('Datos de tarjeta simulada inválidos')).toBeVisible();
 await page.getByLabel('Número de tarjeta').fill('4242424242424242');
 await page.getByRole('button',{name:'Confirmar pago'}).click();
 await expect(page.getByText('Pago aprobado.',{exact:false})).toBeVisible();
 await expect(page.getByText(/Tarjeta:.*915\.00/)).toBeVisible();
 await addKit(page);await page.goto('/client/cart');await page.getByLabel('Cupón',{exact:true}).fill('DEMO15');await page.getByRole('button',{name:'Aplicar cupón'}).click();await expect(page.getByText('Este cupón ya fue canjeado')).toBeVisible();
});
test('FIX-026 y FIX-027: wallet y orden confirmada',async({page})=>{
 await login(page,'wallet');await addKit(page);await payWallet(page);
 await expect(page.getByText(/Billetera:.*900\.00/)).toBeVisible();
 await page.goto('/client/orders');await expect(page.getByRole('heading',{name:/Kit demo/})).toBeVisible();
 await expect(page.getByText(/Total:.*100\.00/)).toBeVisible();
});
