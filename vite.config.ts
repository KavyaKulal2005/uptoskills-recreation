import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    host: true,
    proxy: {
      // Local development: forward API calls to the Express server. Production
      // deployments need an explicit serverless/API deployment decision.
      '/api': {
        target: process.env.API_PROXY_TARGET || 'http://localhost:5000',
        changeOrigin: true
      }
    }
  },
  build: {
    target: 'es2020',
    sourcemap: false,
    // The static deployment uses a strict CSP with script-src 'self'. Vite's
    // optional modulepreload polyfill is an inline script, so it is disabled;
    // modern browsers still preload module chunks.
    modulePreload: { polyfill: false },
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom']
        }
      }
    }
  },
  test: {
    pool: 'forks',
    environment: 'node'
  }
} as any);
