import { PIECE_IDS, PIECES, SQUARE_AREA } from './pieces';
import { area } from './polygon';
import type { Pieces, Shade } from './types';

/** Taille d'une zone de joueur, en unités de grille. */
export const ZONE_W = 54;
export const ZONE_H = 30;
export const SEATS = 5;
export const HAND = 3;

export type Rng = () => number;

function shuffle<T>(arr: T[], rng: Rng): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Une main dont l'aire vaut celle d'un carré pourrait déjà former un carré :
 * on l'écarte, ce qui garantit que personne ne commence avec un carré complet.
 */
export function handCouldBeSquare(ids: string[]): boolean {
  const a = ids.reduce((s, id) => s + area(PIECES[id].outline), 0);
  return Math.abs(a - SQUARE_AREA) < 0.5;
}

export function dealHands(rng: Rng = Math.random): string[][] {
  for (let attempt = 0; attempt < 10000; attempt++) {
    const ids = shuffle(PIECE_IDS, rng);
    const hands = Array.from({ length: SEATS }, (_, s) => ids.slice(s * HAND, s * HAND + HAND));
    if (!hands.some(handCouldBeSquare)) return hands;
  }
  throw new Error('Tirage impossible');
}

/** Deux teintes tirées au hasard, de 6 à 9 pièces chacune, sans lien avec les carrés d'origine. */
export function dealShades(rng: Rng = Math.random): Record<string, Shade> {
  const light = 6 + Math.floor(rng() * 4);
  const order = shuffle(PIECE_IDS, rng);
  return Object.fromEntries(order.map((id, i) => [id, i < light ? 'clair' : 'fonce'])) as Record<string, Shade>;
}

/** Position de départ : les 3 pièces alignées dans la zone, tournées et retournées au hasard, comme sorties d'une enveloppe. */
export function dealPieces(rng: Rng = Math.random): Pieces {
  const hands = dealHands(rng);
  const shades = dealShades(rng);
  const pieces: Pieces = {};
  let z = 1;
  hands.forEach((hand, seat) => {
    hand.forEach((id, i) => {
      pieces[id] = {
        owner: seat,
        x: (ZONE_W * (2 * i + 1)) / (2 * HAND),
        y: ZONE_H / 2,
        rot: Math.round(rng() * 360),
        flip: rng() < 0.5,
        shade: shades[id],
        z: z++,
      };
    });
  });
  return pieces;
}

/** Garde le centre d'une pièce dans sa zone (au moins à moitié visible). */
export function clampToZone(x: number, y: number): [number, number] {
  return [Math.min(ZONE_W - 2, Math.max(2, x)), Math.min(ZONE_H - 2, Math.max(2, y))];
}
