import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        // Required so multipart ZIP uploads are forwarded correctly in dev.
        configure: (proxy) => {
          proxy.on('proxyReq', (proxyReq, req) => {
            if (req.headers['content-type']?.includes('multipart/form-data')) {
              proxyReq.setHeader('content-type', req.headers['content-type']);
            }
          });
        },
      },
    },
  },
  preview: {
    port: 4173,
  },
});
