import { centroid } from './polygon';
import type { PieceDef, Point, Poly } from './types';

/** Côté d'un carré, en unités de grille. */
export const SIDE = 12;
export const SQUARE_AREA = SIDE * SIDE;

/**
 * Le jeu de l'auteur : 5 carrés de 12 × 12, 3 pièces chacun.
 * Seule source des formes : le jeu en ligne et le patron PDF en dépendent.
 */
export const PIECE_DEFS: PieceDef[] = [
  { id: '1a', square: 1, outline: [[0, 0], [6, 0], [0, 6]] },
  { id: '1b', square: 1, outline: [[6, 6], [12, 6], [12, 12], [6, 12]] },
  {
    id: '1c',
    square: 1,
    outline: [[6, 0], [12, 0], [12, 6], [6, 6], [6, 12], [0, 12], [0, 6]],
    parts: [
      [[6, 0], [12, 0], [12, 6], [6, 6]],
      [[6, 0], [6, 12], [0, 12], [0, 6]],
    ],
  },
  { id: '2a', square: 2, outline: [[0, 0], [6, 0], [6, 6], [0, 12]] },
  { id: '2b', square: 2, outline: [[6, 0], [12, 0], [12, 12], [6, 6]] },
  { id: '2c', square: 2, outline: [[0, 12], [6, 6], [12, 12]] },
  { id: '3a', square: 3, outline: [[0, 0], [12, 0], [0, 12]] },
  { id: '3b', square: 3, outline: [[12, 0], [12, 6], [6, 12], [0, 12]] },
  { id: '3c', square: 3, outline: [[12, 6], [12, 12], [6, 12]] },
  { id: '4a', square: 4, outline: [[0, 0], [6, 0], [0, 6]] },
  { id: '4b', square: 4, outline: [[12, 6], [12, 12], [6, 12]] },
  { id: '4c', square: 4, outline: [[6, 0], [12, 0], [12, 6], [6, 12], [0, 12], [0, 6]] },
  { id: '5a', square: 5, outline: [[0, 0], [6, 0], [0, 12]] },
  { id: '5b', square: 5, outline: [[6, 0], [6, 12], [0, 12]] },
  { id: '5c', square: 5, outline: [[6, 0], [12, 0], [12, 12], [6, 12]] },
];

export const PIECE_IDS = PIECE_DEFS.map((p) => p.id);

export interface ShapedPiece extends PieceDef {
  /** Centre de gravité dans le carré d'origine. */
  home: Point;
  /** Contour centré sur le centre de gravité : c'est la forme manipulée sur la table. */
  local: Poly;
  /** Parties convexes centrées de la même façon. */
  localParts: Poly[];
  /** Rayon du cercle centré sur le centre de gravité qui contient la pièce. */
  radius: number;
}

export const PIECES: Record<string, ShapedPiece> = Object.fromEntries(
  PIECE_DEFS.map((d) => {
    const home = centroid(d.outline);
    const shift = (p: Poly) => p.map(([x, y]) => [x - home[0], y - home[1]] as Point);
    const local = shift(d.outline);
    const localParts = (d.parts ?? [d.outline]).map(shift);
    const radius = Math.max(...local.map(([x, y]) => Math.hypot(x, y)));
    return [d.id, { ...d, home, local, localParts, radius }];
  }),
);
