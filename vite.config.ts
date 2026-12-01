import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Sito completamente statico: nessun server, nessuna funzione, nessuna variabile
// d'ambiente. Cloudflare Pages può servire `dist/` così com'è, gratis.
export default defineConfig({
  plugins: [react()],
  build: {
    target: 'es2022',
  },
});
