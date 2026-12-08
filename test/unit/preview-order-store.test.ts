import { beforeEach, describe, expect, it } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { usePreviewOrderStore } from '../../src/stores/preview-order';

describe('preview order store', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it('should start empty with a zero total', () => {
    const store = usePreviewOrderStore();
    expect(store.items).toEqual([]);
    expect(store.total()).toBe(0);
  });

  it('should add a product with its quantity', () => {
    const store = usePreviewOrderStore();
    store.agregarPreviewOrder({ id: 1, n_Precio: 2.5 }, 2);
    expect(store.items).toEqual([{ producto: { id: 1, n_Precio: 2.5 }, cantidad: 2 }]);
  });

  it('should accumulate the quantity of a product already in the order', () => {
    const store = usePreviewOrderStore();
    store.agregarPreviewOrder({ id: 1 }, 2);
    store.agregarPreviewOrder({ id: 1 }, 3);
    expect(store.items).toHaveLength(1);
    expect(store.items[0].cantidad).toBe(5);
  });

  it.each([0, -1])('should ignore a quantity of %i', (cantidad) => {
    const store = usePreviewOrderStore();
    store.agregarPreviewOrder({ id: 1 }, cantidad);
    expect(store.items).toEqual([]);
  });

  it('should total price times quantity treating a missing price as zero', () => {
    const store = usePreviewOrderStore();
    store.agregarPreviewOrder({ id: 1, n_Precio: 2.5 }, 2);
    store.agregarPreviewOrder({ id: 2 }, 4);
    expect(store.total()).toBe(5);
  });

  it('should clear the order', () => {
    const store = usePreviewOrderStore();
    store.agregarPreviewOrder({ id: 1, n_Precio: 1 }, 1);
    store.limpiarPreviewOrder();
    expect(store.items).toEqual([]);
    expect(store.total()).toBe(0);
  });
});
