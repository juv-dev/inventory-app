import { defineConfig, loadEnv } from 'vite';
import vue from '@vitejs/plugin-vue';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '', '');
  return {
    server: { port: 1805 },
    plugins: [vue(), tailwindcss()],
    base: env.VITE_BASE_PATH ?? './',
    build: {
      emptyOutDir: true,
      manifest: false,
      assetsInlineLimit: 0,
      rollupOptions: {
        output: {
          entryFileNames: '[name]-[hash].js',
          chunkFileNames: '[name].[hash].js',
          compact: true,
          manualChunks: {
            vendor: ['vue', 'vue-router', 'vue-final-modal', 'pinia'],
          },
          assetFileNames: ({ names }) => {
            const name = names[0] ?? '';
            if (/\.(gif|jpe?g|png|webp|svg)$/.test(name)) return 'images/[name]-[hash].[ext]';
            if (/\.json$/.test(name)) return 'json/[name]-[hash].[ext]';
            if (/\.css$/.test(name)) return 'css/[name]-[hash].[ext]';
            if (/\.(woff2?|eot|ttf|otf)(\?.*)?$/.test(name)) return 'fonts/[name]-[hash].[ext]';
            return '[name]-[hash].[ext]';
          },
        },
      },
    },
  };
});
