import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  server: {
    // We keep the proxy specific to /api to ensure it doesn't 
    // interfere with CSS or static asset loading
    proxy: {
      '/api': {
        target: 'https://smartjob-backend-duuz.onrender.com',
        changeOrigin: true,
        secure: true,
      }
    }
  }
})