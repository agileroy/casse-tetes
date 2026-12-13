import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Mode essai local sans Firebase (npm run dev:fake) : les modules Firebase sont remplacés par dev/fake-firebase.ts
const fake = process.env.VITE_FAKE === '1';

// Publié sur https://agileroy.github.io/casse-tetes/ ; chemins relatifs : le site marche quel que soit le nom du dépôt.
export default defineConfig({
  base: './',
  plugins: [react()],
  resolve: {
    alias: fake ? [{ find: /^firebase\/(app|auth|database)$/, replacement: fileURLToPath(new URL('./dev/fake-firebase.ts', import.meta.url)) }] : [],
  },
});
