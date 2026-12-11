import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // Relative paths so the build works at any subpath, e.g. GitHub Pages' /tailwind-quest/.
  base: './',
  plugins: [react(), tailwindcss()],
})
