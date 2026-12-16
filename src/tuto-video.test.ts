/// <reference types="node" />
import { existsSync, readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

// L'accueil intègre directement le tuto vidéo : la vidéo, son aperçu et ses sous-titres sont publiés avec le site (public/video).
test("le tuto vidéo de l'accueil a sa vidéo, son aperçu et ses sous-titres", () => {
  const hub = readFileSync(new URL('./ui/Hub.tsx', import.meta.url), 'utf8');
  for (const f of ['mp4', 'jpg', 'vtt']) {
    expect(hub).toContain(`video/tuto.${f}`);
    expect(existsSync(new URL(`../public/video/tuto.${f}`, import.meta.url))).toBe(true);
  }
});
