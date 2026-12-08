import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { Producto } from './productos';

interface PreviewOrderItem {
  producto: Producto;
  cantidad: number;
}

export const usePreviewOrderStore = defineStore('previewOrder', () => {
  const items = ref<PreviewOrderItem[]>([]);

  function agregarPreviewOrder(producto: Producto, cantidad: number): void {
    if (cantidad <= 0) return;
    const existente = items.value.find(i => i.producto.id === producto.id);
    if (existente) {
      existente.cantidad += cantidad;
    } else {
      items.value.push({ producto, cantidad });
    }
  }

  function limpiarPreviewOrder(): void {
    items.value = [];
  }

  const total = (): number => items.value.reduce((sum, i) => sum + i.cantidad * (i.producto.n_Precio ?? 0), 0);

  return { items, agregarPreviewOrder, limpiarPreviewOrder, total };
});