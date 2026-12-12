import { ZONE_H, ZONE_W } from '../geometry/deal';
import { PIECES } from '../geometry/pieces';
import type { Pieces } from '../geometry/types';

/** Taille de la table (viewBox SVG), en unités de grille. */
export const VIEW_W = 124;
export const VIEW_H = 86;

export interface ZoneRect {
  x: number;
  y: number;
  /** Échelle d'affichage : 1 pour sa propre zone, plus petit pour les coéquipiers. */
  s: number;
}

/**
 * Disposition autour de la table, vue depuis la place k = 0 (en bas, en grand).
 * k = 1 à gauche, 2 en haut à gauche, 3 en haut à droite, 4 à droite : l'ordre des places autour d'une vraie table.
 * Le centre reste vide : on ne peut pas y poser de pièce.
 */
export const OTHER_SCALE = 0.6;
const OW = ZONE_W * OTHER_SCALE;
export const ZONES: ZoneRect[] = [
  { x: (VIEW_W - ZONE_W) / 2, y: VIEW_H - ZONE_H - 2, s: 1 },
  { x: 2, y: 46, s: OTHER_SCALE },
  { x: 18, y: 5, s: OTHER_SCALE },
  { x: VIEW_W - 18 - OW, y: 5, s: OTHER_SCALE },
  { x: VIEW_W - 2 - OW, y: 46, s: OTHER_SCALE },
];

/** Place affichée à la position k, vue depuis la place perspective. */
export const seatAt = (perspective: number, k: number) => (perspective + k) % 5;
export const posOf = (perspective: number, seat: number) => (seat - perspective + 5) % 5;

export function zoneContains(z: ZoneRect, x: number, y: number): boolean {
  return x >= z.x && x <= z.x + ZONE_W * z.s && y >= z.y && y <= z.y + ZONE_H * z.s;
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
