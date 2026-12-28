import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // Relative base ensures assets load properly on GitHub Pages subpaths (/repo-name/) and custom domains
  base: './',
  plugins: [react()],
  server: {
    port: 5174,
    open: false,
  },
})
