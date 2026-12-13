import { ZONE_H, ZONE_W } from '../geometry/deal';
import { PIECES } from '../geometry/pieces';
import type { Pieces } from '../geometry/types';

/**
 * Dispositions de la table. Chaque zone garde son repère (ZONE_W × ZONE_H unités) ;
 * la disposition dit où la placer dans la vue SVG (centre) et à quelle échelle.
 * k = 0 est la place affichée « chez soi », puis k = 1 à 4 les places suivantes autour de la table.
 */
export type LayoutName = 'band' | 'ring' | 'ring-equal';

export interface ZoneBox {
  cx: number;
  cy: number;
  s: number;
}

export interface Layout {
  name: LayoutName;
  view: { x: number; y: number; w: number; h: number };
  zones: ZoneBox[];
  /** Taille du texte des pseudos, en unités de la vue. */
  label: number;
  /** Table ovale et trou central (anneau). */
  table?: { cx: number; cy: number; rx: number; ry: number };
  hole?: { cx: number; cy: number; rx: number; ry: number };
}

/** Largeur (px) en dessous de laquelle on passe en disposition bande. */
export const BAND_BREAKPOINT = 820;

const MINI = 0.48;
const miniW = ZONE_W * MINI;

/** Téléphone et tablette : quatre vignettes en haut, sa zone en grand dessous. */
const BAND: Layout = {
  name: 'band',
  view: { x: 0, y: 0, w: 112, h: 94 },
  label: 3.2,
  zones: [
    { cx: 56, cy: 61.5, s: 2 },
    ...[0, 1, 2, 3].map((i) => ({ cx: 2 + miniW / 2 + i * (miniW + 2), cy: 4.5 + (ZONE_H * MINI) / 2, s: MINI })),
  ],
};

/** Ordinateur : table ovale, sa zone en bas, les coéquipiers autour, trou au centre. */
const RING: Layout = {
  name: 'ring',
  view: { x: 0, y: 0, w: 200, h: 132 },
  label: 3.4,
  table: { cx: 100, cy: 67, rx: 99, ry: 64 },
  hole: { cx: 100, cy: 58, rx: 15, ry: 10 },
  zones: [
    { cx: 100, cy: 105, s: 1.5 },
    { cx: 31, cy: 70, s: 0.85 },
    { cx: 62, cy: 23, s: 0.85 },
    { cx: 138, cy: 23, s: 0.85 },
    { cx: 169, cy: 70, s: 0.85 },
  ],
};

/** Vue animateur : l'anneau avec cinq zones de même taille. */
const RING_EQUAL: Layout = {
  ...RING,
  name: 'ring-equal',
  zones: [{ cx: 100, cy: 105, s: 0.85 }, ...RING.zones.slice(1)],
};

export const LAYOUTS: Record<LayoutName, Layout> = { band: BAND, ring: RING, 'ring-equal': RING_EQUAL };

/** Place affichée à la position k, vue depuis la place perspective. */
export const seatAt = (perspective: number, k: number) => (perspective + k) % 5;
export const posOf = (perspective: number, seat: number) => (seat - perspective + 5) % 5;

export function zoneRect(z: ZoneBox) {
  const w = ZONE_W * z.s;
  const h = ZONE_H * z.s;
  return { x: z.cx - w / 2, y: z.cy - h / 2, w, h };
}

/** Point de la zone (unités de zone) → point de la vue. */
export function fromZone(z: ZoneBox, x: number, y: number): { x: number; y: number } {
  const r = zoneRect(z);
  return { x: r.x + x * z.s, y: r.y + y * z.s };
}

/** Point de la vue → point de la zone. */
export function toZone(z: ZoneBox, x: number, y: number): { x: number; y: number } {
  const r = zoneRect(z);
  return { x: (x - r.x) / z.s, y: (y - r.y) / z.s };
}

export function zoneContains(z: ZoneBox, x: number, y: number): boolean {
  const r = zoneRect(z);
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

/** Point libre dans la zone d'un joueur, pour y poser une pièce reçue. */
export function freeSpot(pieces: Pieces, seat: number, id: string): { x: number; y: number } {
  const r = PIECES[id].radius;
  const others = Object.entries(pieces).filter(([pid, p]) => p.owner === seat && pid !== id);
  let best = { x: ZONE_W / 2, y: ZONE_H / 2, score: -Infinity };
  const minX = Math.min(r, ZONE_W / 2);
  const minY = Math.min(r, ZONE_H / 2);
  for (let x = minX; x <= ZONE_W - minX + 1e-9; x += 1.5) {
    for (let y = minY; y <= ZONE_H - minY + 1e-9; y += 1.5) {
      let score = 1000;
      for (const [pid, p] of others) score = Math.min(score, Math.hypot(p.x - x, p.y - y) - r - PIECES[pid].radius);
      if (score > best.score + 1e-9) best = { x, y, score };
    }
  }
  return { x: best.x, y: best.y };
}
