import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/detect': {
        target: 'http://127.0.0.1:5000',
        changeOrigin: true
      },
      '/search': {
        target: 'http://127.0.0.1:5000',
        changeOrigin: true
      },
      '/stats_data': {
        target: 'http://127.0.0.1:5000',
        changeOrigin: true
      },
      '/add_vehicle': {
        target: 'http://127.0.0.1:5000',
        changeOrigin: true
      },
      '/delete_vehicle': {
        target: 'http://127.0.0.1:5000',
        changeOrigin: true
      },
      '/api': {
        target: 'http://127.0.0.1:5000',
        changeOrigin: true
      }
    }
  }
})
