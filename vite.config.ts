import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Mode essai local sans Firebase (npm run dev:fake) : les modules Firebase sont remplacés par dev/fake-firebase.ts
const fake = process.env.VITE_FAKE === '1';

// Publié sur https://agileroy.github.io/casse-tetes/ ; chemins relatifs : le site marche quel que soit le nom du dépôt.
export default defineConfig({
  base: './',
  plugins: [react()],
  // Firebase et React dans des fichiers à part : ils restent en cache d'une version de l'application à l'autre.
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/node_modules/firebase/') || id.includes('/node_modules/@firebase/')) return 'firebase';
          if (/\/node_modules\/(react|react-dom|scheduler)\//.test(id)) return 'react';
          return undefined;
        },
      },
    },
  },
  resolve: {
    alias: fake ? [{ find: /^firebase\/(app|auth|database)$/, replacement: fileURLToPath(new URL('./dev/fake-firebase.ts', import.meta.url)) }] : [],
  },
});
