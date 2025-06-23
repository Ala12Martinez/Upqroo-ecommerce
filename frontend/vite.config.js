import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@config': resolve(__dirname, 'src/config'),
    },
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:5000', // backend
        changeOrigin: true,
        rewrite: p => p.replace(/^\/api/, '/api'),
      },
    },
  },
});
