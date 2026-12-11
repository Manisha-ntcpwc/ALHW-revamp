import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// API_PROXY_TARGET lets the dev server talk to an API on another port
// (e.g. when 5000 is taken by the Docker stack)
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: true,
    port: 5173,
    proxy: { '/api': { target: process.env.API_PROXY_TARGET || 'http://localhost:5000', changeOrigin: true } },
  },
})
