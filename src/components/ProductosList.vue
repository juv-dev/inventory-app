<template>
    <div class="max-w-4xl mx-auto p-6 mt-8">
        <div class="flex items-center justify-between mb-4">
            <h1 class="text-3xl font-extrabold text-blue-700">Listado de Productos</h1>
        </div>

        <!-- Filtros de categorías -->
        <div class="flex flex-wrap gap-2 mb-6 justify-center">
            <Filters
                :categorias="categorias"
                :categoriaActiva="categoriaActiva"
                @update:categoriaActiva="categoriaActiva = $event"
            />
        </div>
        <!-- Loader si no hay data -->
        <div v-if="cargando" class="text-center text-blue-600 my-8">
            Cargando productos...
        </div>
        <div v-else>
            <div v-if="productosPorCategoria[categoriaActiva]">
              
                <List 
                :stockMap="stockMap" 
                :categorias="categorias"
                :categoriaActiva="categoriaActiva"
                :incrementStock="incrementStock"
                :decrementStock="decrementStock"
                :productosPorCategoria="productosPorCategoria"
                />

               
            </div>
                <div v-else class="text-gray-500 text-center my-6">No hay productos para esta categoría.</div>
            </div>
        </div>
</template>

<script setup lang="ts">
import { ref, onMounted, reactive, watch, computed } from 'vue';
import { useProductosStore, type Producto } from '../stores/productos';
import List from './products/list.vue';
import Filters from './products/filters.vue';

const productosStore = useProductosStore();
const productosPorCategoria = computed(() => productosStore.productosPorCategoria);

const cargando = ref(true);

// Categorías y filtro activo
const categorias = computed(() => Object.keys(productosPorCategoria.value || {}));
const categoriaActiva = ref('');
const stockMap = reactive<Record<number, number>>({});

// Cargar productos al montar
onMounted(async () => {
    cargando.value = true;
    await productosStore.cargarProductos();
    cargando.value = false;
});

watch(productosPorCategoria, (agrupados) => {
    cargando.value = Object.keys(agrupados).length === 0;
    // Si la categoría activa no existe o está vacía, selecciona la primera con productos
    if (!categoriaActiva.value || !agrupados[categoriaActiva.value] || !agrupados[categoriaActiva.value].length) {
        const catConProductos = Object.keys(agrupados).find(cat => agrupados[cat] && agrupados[cat].length);
        categoriaActiva.value = catConProductos || '';
    }
}, { immediate: true });

// Inicializar stockMap cada vez que se cargan productos
watch(
    () => productosStore.productos,
    (productos) => {
        productos.forEach(producto => {
            const id = producto.iD_Producto as number;
            if (!(id in stockMap)) {
                stockMap[id] = producto.n_Stock_Minima ?? 0;
            }
        });
    },
    { immediate: true }
);



function incrementStock(producto: Producto) {
    const id = producto.iD_Producto as number;
    const max = producto.n_Stock_Maximo ?? 999999;
    if (stockMap[id] < max) {
        stockMap[id] = Number(stockMap[id]) + 1;
    }
}

function decrementStock(producto: Producto) {
    const id = producto.iD_Producto as number;
    const min = producto.n_Stock_Minima ?? 0;
    if (stockMap[id] > min) {
        stockMap[id] = Number(stockMap[id]) - 1;
    }
}
</script>