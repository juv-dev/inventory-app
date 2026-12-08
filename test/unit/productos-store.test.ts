import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { useProductosStore } from '../../src/stores/productos';

describe('productos store', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    localStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe('clasificarCategoria', () => {
    it.each([
      ['Leche entera', 'Comida'],
      ['Laptop gamer', 'Tecnologia'],
      ['Polo blanco', 'Ropa'],
      ['Cuadro decorativo', 'Decoraciones'],
      ['Collar perro', 'Mascotas'],
      ['Martillo', 'Herramientas'],
      ['Sillón', 'Otros'],
    ])('should classify "%s" as %s', (t_Nombre, esperado) => {
      expect(useProductosStore().clasificarCategoria({ t_Nombre })).toBe(esperado);
    });

    it.each([
      ['Silla gamer', 'Tecnologia'],
      ['Silla de oficina', 'Decoraciones'],
      ['Kit motor', 'Herramientas'],
      ['Arena para gato', 'Mascotas'],
      ['Comida gato adulto', 'Mascotas'],
    ])('should apply the special case for "%s"', (t_Nombre, esperado) => {
      expect(useProductosStore().clasificarCategoria({ t_Nombre })).toBe(esperado);
    });

    it('should ignore accents, case and punctuation', () => {
      expect(useProductosStore().clasificarCategoria({ t_Nombre: 'CAFÉ, (molido)' })).toBe('Comida');
    });

    it('should match plural forms of a keyword', () => {
      expect(useProductosStore().clasificarCategoria({ t_Nombre: 'Peras' })).toBe('Comida');
      expect(useProductosStore().clasificarCategoria({ t_Nombre: 'Limones' })).toBe('Comida');
    });

    it('should match every word of a multi word keyword in any order', () => {
      expect(useProductosStore().clasificarCategoria({ t_Nombre: 'silicona pistola' })).toBe('Herramientas');
    });

    it('should return Otros when the product has no name', () => {
      expect(useProductosStore().clasificarCategoria({})).toBe('Otros');
    });
  });

  describe('cargarProductos', () => {
    it('should load and classify the products returned by the API', async () => {
      vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
        json: async () => ({ ltProductos: [{ id: 1, t_Nombre: 'Arroz' }] }),
      }));
      const store = useProductosStore();
      await store.cargarProductos();
      expect(store.productos).toEqual([{ id: 1, t_Nombre: 'Arroz', categoria: 'Comida' }]);
    });

    it('should keep an empty list when the API response has no products', async () => {
      vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ json: async () => ({}) }));
      const store = useProductosStore();
      await store.cargarProductos();
      expect(store.productos).toEqual([]);
    });

    it('should fall back to local products when the API fails', async () => {
      vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
      localStorage.setItem('productos_local', JSON.stringify([
        { Nombre: 'Mouse', Precio: 10, Foto: 'abc', Categoria: 'Tecnologia', n_Cantidad: 3 },
        { Nombre: 'Pan', Precio: 1 },
      ]));
      const store = useProductosStore();
      await store.cargarProductos();
      expect(store.productos).toEqual([
        { Nombre: 'Mouse', Precio: 10, Foto: 'abc', Categoria: 'Tecnologia', n_Cantidad: 3, t_Nombre: 'Mouse', n_Precio: 10, t_Foto: 'abc', categoria: 'Tecnologia' },
        { Nombre: 'Pan', Precio: 1, t_Nombre: 'Pan', n_Precio: 1, t_Foto: undefined, categoria: 'Comida', n_Cantidad: 0 },
      ]);
    });

    it('should place local products before API products', async () => {
      vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
        json: async () => ({ ltProductos: [{ id: 2, t_Nombre: 'Arroz' }] }),
      }));
      localStorage.setItem('productos_local', JSON.stringify([{ Nombre: 'Mouse', Precio: 10 }]));
      const store = useProductosStore();
      await store.cargarProductos();
      expect(store.productos.map((p) => p.t_Nombre)).toEqual(['Mouse', 'Arroz']);
    });
  });

  describe('productosPorCategoria', () => {
    it('should expose every category even when empty', () => {
      expect(Object.keys(useProductosStore().productosPorCategoria)).toEqual([
        'Comida', 'Tecnologia', 'Ropa', 'Decoraciones', 'Mascotas', 'Herramientas', 'Otros',
      ]);
    });

    it('should group products by category and default to Otros', () => {
      const store = useProductosStore();
      store.productos = [
        { id: 1, categoria: 'Ropa' },
        { id: 2 },
        { id: 3, categoria: 'Nueva' },
      ];
      expect(store.productosPorCategoria.Ropa).toHaveLength(1);
      expect(store.productosPorCategoria.Otros).toHaveLength(1);
      expect(store.productosPorCategoria.Nueva).toEqual([{ id: 3, categoria: 'Nueva' }]);
    });
  });

  describe('stock', () => {
    it('should increment up to the maximum stock', () => {
      const store = useProductosStore();
      store.productos = [{ id: 1, n_Stock: 1, n_Stock_Maximo: 2 }];
      store.incrementarStock({ id: 1 });
      store.incrementarStock({ id: 1 });
      expect(store.productos[0].n_Stock).toBe(2);
    });

    it('should default the maximum to 5 and a missing stock to 0', () => {
      const store = useProductosStore();
      store.productos = [{ id: 1, n_Stock: 5 }, { id: 2 }];
      store.incrementarStock({ id: 1 });
      store.incrementarStock({ id: 2 });
      expect(store.productos[0].n_Stock).toBe(5);
      expect(store.productos[1].n_Stock).toBe(1);
    });

    it('should decrement down to the minimum stock', () => {
      const store = useProductosStore();
      store.productos = [{ id: 1, n_Stock: 3, n_Stock_Minima: 2 }];
      store.decrementarStock({ id: 1 });
      store.decrementarStock({ id: 1 });
      expect(store.productos[0].n_Stock).toBe(2);
    });

    it('should default the minimum to 1 and a missing stock to 0', () => {
      const store = useProductosStore();
      store.productos = [{ id: 1, n_Stock: 1 }, { id: 2 }];
      store.decrementarStock({ id: 1 });
      store.decrementarStock({ id: 2 });
      expect(store.productos[0].n_Stock).toBe(1);
      expect(store.productos[1].n_Stock).toBeUndefined();
    });

    it('should ignore products that are not in the store', () => {
      const store = useProductosStore();
      store.productos = [{ id: 1, n_Stock: 2 }];
      store.incrementarStock({ id: 9 });
      store.decrementarStock({ id: 9 });
      expect(store.productos[0].n_Stock).toBe(2);
    });
  });
});
