import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/WEB-PIKY-505/',
  // three.js alone is ~725 kB and cannot be split further; backgrounds already load lazily
  build: { chunkSizeWarningLimit: 800 },
})
