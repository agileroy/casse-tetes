/** Un point [x, y] en unités de grille (un carré fait 12 unités de côté). */
export type Point = [number, number];
export type Poly = Point[];

export type Shade = 'clair' | 'fonce';

/** Définition d'une pièce : son carré d'origine et son contour dans ce carré. */
export interface PieceDef {
  id: string;
  square: number;
  /** Contour dans le carré d'origine (0..12), sens quelconque. */
  outline: Poly;
  /** Découpage en parties convexes, si la pièce n'est pas convexe. */
  parts?: Poly[];
}

/** État d'une pièce sur la table. Position du centre de gravité dans le repère de la zone du propriétaire. */
export interface PieceState {
  owner: number;
  x: number;
  y: number;
  /** Rotation en degrés, sens horaire à l'écran. */
  rot: number;
  /** Miroir horizontal, appliqué avant la rotation. */
  flip: boolean;
  shade: Shade;
  z: number;
}

export type Pieces = Record<string, PieceState>;

/** Une pièce posée : son contour et ses parties convexes, dans le repère de la zone. */
export interface Placed {
  poly: Poly;
  parts: Poly[];
}
