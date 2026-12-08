import { expect, test, type Page } from '@playwright/test';

const API = '**/WCF_Productos_Movil/F_Listado_Test';

async function mockApi(page: Page, productos: object[]) {
  await page.route(API, (route) =>
    route.fulfill({ json: { ltProductos: productos } }),
  );
}

test.describe('product list', () => {
  test('should redirect the root path to the product list and show API products by category', async ({ page }) => {
    await mockApi(page, [
      { id: 1, iD_Producto: 1, t_Nombre: 'Arroz', n_Precio: 4.5, n_Cantidad: 10 },
    ]);
    await page.goto('/');
    await expect(page).toHaveURL(/\/productos$/);
    await expect(page.getByRole('heading', { name: 'Listado de Productos' })).toBeVisible();
    await expect(page.getByRole('tab', { name: 'Comida' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Arroz' })).toBeVisible();
    await expect(page.getByText('S/ 4.50')).toBeVisible();
  });

  test('should add a product to the order and show the total', async ({ page }) => {
    await mockApi(page, [
      { id: 1, iD_Producto: 1, t_Nombre: 'Arroz', n_Precio: 4.5, n_Cantidad: 10 },
    ]);
    await page.goto('/productos');
    await page.getByRole('button', { name: '+' }).click();
    await page.getByRole('button', { name: '+' }).click();
    await page.getByRole('button', { name: 'Agregar al carrito' }).click();
    await expect(page).toHaveURL(/\/preview-order$/);
    await expect(page.getByText('Arroz - 2 x S/ 4.50')).toBeVisible();
    await expect(page.getByText('Total: S/ 9.00')).toBeVisible();
  });

  test('should keep working when the API is unreachable', async ({ page }) => {
    await page.route(API, (route) => route.abort());
    await page.goto('/productos');
    await expect(page.getByRole('heading', { name: 'Listado de Productos' })).toBeVisible();
  });
});

test.describe('authentication', () => {
  test('should send anonymous users from the CRUD to the login', async ({ page }) => {
    await page.goto('/productos/crud');
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole('heading', { name: 'Iniciar sesión' })).toBeVisible();
  });

  test('should reject wrong credentials', async ({ page }) => {
    await page.goto('/login');
    await page.locator('input').first().fill('admin');
    await page.locator('input[type=password]').fill('wrong');
    await page.getByRole('button', { name: 'Entrar' }).click();
    await expect(page.getByText('Credenciales incorrectas')).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);
  });

  test('should log in and create, edit and delete a local product', async ({ page }) => {
    await mockApi(page, []);
    await page.goto('/login');
    await page.locator('input').first().fill('admin');
    await page.locator('input[type=password]').fill('admin');
    await page.getByRole('button', { name: 'Entrar' }).click();
    await expect(page).toHaveURL(/\/productos\/crud$/);

    const form = page.locator('form');
    await form.locator('input').nth(0).fill('C-1');
    await form.locator('input').nth(1).fill('Mouse gamer');
    await form.locator('select').selectOption('Tecnologia');
    await form.locator('input[type=number]').nth(0).fill('5');
    await form.locator('input[type=number]').nth(1).fill('25.5');
    await page.getByRole('button', { name: 'Guardar' }).click();
    await expect(page.getByText('Mouse gamer')).toBeVisible();
    await expect(page.getByText('S/ 25.5')).toBeVisible();

    await page.getByRole('button', { name: 'Editar' }).click();
    await form.locator('input').nth(1).fill('Mouse pro');
    await page.getByRole('button', { name: 'Actualizar' }).click();
    await expect(page.getByText('Mouse pro')).toBeVisible();

    await page.getByRole('button', { name: 'Eliminar' }).click();
    await expect(page.getByText('Mouse pro')).toHaveCount(0);
  });
});
