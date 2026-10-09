import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import postcss from 'postcss'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/',
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'https://localhost:44393',
        changeOrigin: true,
        secure: false,
        headers: {
          'x-api-key': 'studio-dev-tenant',
        },
      },
    },
  },
  css: {
    postcss: 'postcss.config.cjs',
  },
})