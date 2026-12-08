import { beforeEach, describe, expect, it } from 'vitest';
import router from '../../src/router';

describe('router', () => {
  beforeEach(async () => {
    localStorage.clear();
    await router.replace('/productos');
  });

  it('should redirect the root path to the product list', async () => {
    await router.push('/');
    expect(router.currentRoute.value.name).toBe('ProductosList');
  });

  it('should send anonymous users from the protected CRUD route to the login', async () => {
    await router.push('/productos/crud');
    expect(router.currentRoute.value.name).toBe('Login');
  });

  it('should allow authenticated users into the CRUD route', async () => {
    localStorage.setItem('auth', 'true');
    await router.push('/productos/crud');
    expect(router.currentRoute.value.name).toBe('ProductosCrud');
  });

  it('should send authenticated users away from the login to the CRUD', async () => {
    localStorage.setItem('auth', 'true');
    await router.push('/login');
    expect(router.currentRoute.value.name).toBe('ProductosCrud');
  });

  it('should show the login to anonymous users', async () => {
    await router.push('/login');
    expect(router.currentRoute.value.name).toBe('Login');
  });

  it('should keep the preview order public', async () => {
    await router.push('/preview-order');
    expect(router.currentRoute.value.name).toBe('carrito');
  });
});
