import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/WEB-PIKY-505/',
  // Chunks that can't be split further: three.js (~725 kB, needed by the WebGL backgrounds) and mermaid's
  // ELK layout engine (~1.5 MB, only fetched if a README diagram uses that layout)
  build: { chunkSizeWarningLimit: 1600 },
})
