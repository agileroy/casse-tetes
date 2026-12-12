import { partsOverlap } from './clip';
import { SIDE, SQUARE_AREA } from './pieces';
import { area, minAreaRect } from './polygon';
import { placedPiece } from './transform';
import type { PieceState, Placed } from './types';

/** Tolérances de reconnaissance d'un carré, en proportion. À régler après les tests de jeu. */
export const TOLERANCE = {
  /** Écart admis sur l'aire totale des pièces (le bon nombre de pièces). */
  area: 0.01,
  /** Recouvrement admis entre pièces, en part de l'aire d'un carré. */
  overlap: 0.03,
  /** Écart admis sur chaque côté du rectangle englobant. */
  side: 0.03,
  /** Part minimale du rectangle englobant couverte par les pièces. */
  fill: 0.97,
};

export interface SquareCheck {
  ok: boolean;
  totalArea: number;
  unionArea: number;
  overlap: number;
  rect: { w: number; h: number };
}

/** Les pièces forment-elles un carré parfait de 12 unités, quelle que soit son orientation ? */
export function checkSquare(items: Placed[]): SquareCheck {
  const totalArea = items.reduce((s, p) => s + area(p.poly), 0);
  const empty: SquareCheck = { ok: false, totalArea, unionArea: 0, overlap: 0, rect: { w: 0, h: 0 } };
  if (items.length === 0 || Math.abs(totalArea - SQUARE_AREA) > SQUARE_AREA * TOLERANCE.area) return empty;

  // Recouvrements deux à deux (les recouvrements triples sont négligeables et ne font que durcir le test)
  let overlap = 0;
  for (let i = 0; i < items.length; i++)
    for (let j = i + 1; j < items.length; j++) overlap += partsOverlap(items[i].parts, items[j].parts);
  const unionArea = totalArea - overlap;
  const rect = minAreaRect(items.flatMap((p) => p.poly));
  const sideOk = (v: number) => Math.abs(v - SIDE) <= SIDE * TOLERANCE.side;
  const ok =
    overlap <= SQUARE_AREA * TOLERANCE.overlap &&
    sideOk(rect.w) &&
    sideOk(rect.h) &&
    unionArea >= rect.area * TOLERANCE.fill;
  return { ok, totalArea, unionArea, overlap, rect: { w: rect.w, h: rect.h } };
}

/** Pièces d'un joueur, posées dans sa zone. */
export function zonePieces(pieces: Record<string, PieceState>, seat: number): Placed[] {
  return Object.entries(pieces)
    .filter(([, p]) => p.owner === seat)
    .map(([id, p]) => placedPiece(id, p));
}

export function isZoneSquare(pieces: Record<string, PieceState>, seat: number): boolean {
  return checkSquare(zonePieces(pieces, seat)).ok;
}

/** L'équipe a gagné : les 5 zones sont des carrés parfaits en même temps. */
export function isTeamDone(pieces: Record<string, PieceState>, seats = 5): boolean {
  for (let s = 0; s < seats; s++) if (!isZoneSquare(pieces, s)) return false;
  return true;
}
