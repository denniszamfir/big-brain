import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Pe GitHub Pages site-ul stă la /big-brain/ (workflow-ul pages.yml setează BASE_PATH);
  // local (dev server, teste, build obișnuit) rămâne la /.
  base: process.env.BASE_PATH ?? '/',
})
