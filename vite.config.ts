import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Served from https://<user>.github.io/steli-demo/
export default defineConfig({
  base: '/steli-demo/',
  plugins: [react(), tailwindcss()],
})
