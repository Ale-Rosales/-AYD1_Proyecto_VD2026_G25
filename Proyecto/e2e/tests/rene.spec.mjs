import { test, expect } from '@playwright/test';
import { addKit, addService, futureLocal, login, png } from './helpers.mjs';

test('FIX-021/022/023: filtros Top 3 y persistencia del carrito', async ({ page }) => {
  await login(page, 'browse');
  await page.goto('/client/catalog');
  await page
    .getByRole('combobox', { name: 'Zona', exact: true })
    .selectOption({ label: 'Chimaltenango' });
  await page.getByRole('button', { name: 'Buscar', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Top 3 proveedores' })).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Técnico Demo', exact: true }),
  ).toBeVisible();
  await addKit(page);
  await page.getByRole('button', { name: 'Cerrar sesión' }).click();
  await expect(page).toHaveURL(/login/);
  await login(page, 'browse');
  await page.goto('/client/cart');
  await expect(
    page.getByRole('heading', { name: 'Kit demo', exact: true }),
  ).toBeVisible();
});

test(
  'FIX-024/029: traslape al pagar, cancelación y reembolso',
  async ({ browser, page }) => {
    await login(page, 'reserve1');
    const other = await browser.newContext({ timezoneId: 'America/Guatemala' });
    const p2 = await other.newPage();

    try {
      await p2.goto((process.env.E2E_URL ?? 'http://localhost:8080') + '/login');
      await p2
        .getByLabel('Correo electrónico')
        .fill('reserve2@fixhub.test');
      await p2
        .getByLabel('Contraseña', { exact: true })
        .fill('FixhubE2E12345');
      await p2
        .getByRole('button', { name: 'Ingresar' })
        .click();
      await expect(p2).toHaveURL(/client$/);

      const local = futureLocal();
      await addService(page, local);
      await p2.goto(
        (process.env.E2E_URL ?? 'http://localhost:8080') + '/client/catalog',
      );
      const card = p2
        .locator('article')
        .filter({
          has: p2.getByRole('heading', { name: 'Servicio demo', exact: true }),
        });
      await card
        .getByLabel('Fecha de cita (hora local)')
        .fill(local);
      await card
        .getByRole('button', { name: 'Agregar Servicio demo al carrito' })
        .click();
      await expect(
        card.getByText('Agregado al carrito.', { exact: false }),
      ).toBeVisible();

      const base = process.env.E2E_URL ?? 'http://localhost:8080';
      await page.goto('/client/cart');
      await page
        .getByRole('combobox', { name: 'Método', exact: true })
        .selectOption('WALLET');
      await page
        .getByRole('button', { name: 'Confirmar pago' })
        .click();
      await expect(
        page.getByText('Pago aprobado.', { exact: false }),
      ).toBeVisible();

      await p2.goto(base + '/client/cart');
      await p2
        .getByRole('combobox', { name: 'Método', exact: true })
        .selectOption('WALLET');
      await p2
        .getByRole('button', { name: 'Confirmar pago' })
        .click();
      await expect(
        p2.getByText('La cita se acaba de ocupar.', { exact: false }),
      ).toBeVisible();
      await expect(
        p2.getByText(/Billetera:.*1[,\s]?000\.00/),
      ).toBeVisible();

      await page.goto('/client/orders');
      await page
        .getByLabel('Motivo de cancelación')
        .fill('Prueba E2E de reembolso');
      page.once('dialog', d => d.accept());
      await page
        .getByRole('button', { name: 'Cancelar orden' })
        .click();
      await expect(
        page.getByText('Reembolsada el', { exact: false }),
      ).toBeVisible();

      await page.goto('/client/cart');
      await expect(
        page.getByText(/Billetera:.*1[,\s]?000\.00/),
      ).toBeVisible();
      await p2
        .getByRole('button', { name: 'Confirmar pago' })
        .click();
      await expect(
        p2.getByText('Pago aprobado.', { exact: false }),
      ).toBeVisible();
    } finally {
      await other.close();
    }
  },
);

test(
  'FIX-030: una reseña después de completar el servicio',
  async ({ page }) => {
    await login(page, 'reviewer');
    await page.goto('/client/orders');
    await page
      .getByLabel('Calificación')
      .selectOption('4');
    await page
      .getByLabel('Reseña', { exact: true })
      .fill('Servicio E2E satisfactorio');
    await page
      .getByRole('button', { name: 'Publicar reseña' })
      .click();
    await expect(
      page.getByText('Tu calificación: 4/5', { exact: false }),
    ).toBeVisible();
  },
);

test('FIX-014 regresión: importar CSV desde el proveedor', async ({ page }) => {
  await login(page, 'provider', 'provider');
  await page.goto('/provider/catalog');
  const csv =
    'nombre,descripcion,tipo,especialidad_id,zona_id,duracion_minutos,tarifa,stock,fotografia\nKit CSV E2E,Prueba,KIT,1,1,0,50.00,5,foto.png';
  await page
    .locator('input[name=csv]')
    .setInputFiles({
      name: 'items.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from(csv),
    });
  await page
    .locator('input[name=photos]')
    .setInputFiles({
      name: 'foto.png',
      mimeType: 'image/png',
      buffer: png,
    });
  await page
    .getByRole('button', { name: 'Importar lote' })
    .click();
  await expect(page.getByText('1 elementos importados')).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Kit CSV E2E' }),
  ).toBeVisible();
});
