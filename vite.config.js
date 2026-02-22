import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    hmr: {
      overlay: false, // Disable HMR overlay to prevent CSP issues
    },
    headers: {
      // Disable CSP completely for development
      'Content-Security-Policy': '',
    },
  },
  define: {
    // Ensure global is defined for compatibility
    global: 'globalThis',
  },
})

