import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Use '/world/' base in production so both apps ship from ONE single Vercel project.
// Local dev stays at '/' (http://127.0.0.1:5174/).
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/world/' : '/',
  plugins: [react()],
  build: {
    outDir: '../dist/world',
    emptyOutDir: true,
  },
}));
