import { CARD_W, COMP, STRIP_W } from './muleArt';

/** Casse-tête des mulets (Sam Loyd, 1858) : deux cartes de mulets et une bande de deux cavaliers. */
export type PieceId = 'muleA' | 'muleB' | 'riders';

export interface MulePiece {
  /** Centre de la pièce dans l'aire de jeu. */
  x: number;
  y: number;
  /** Rotation en degrés : quarts de tour aux boutons, ou libre à la main avec la poignée. */
  rot: number;
}

export type MuleState = Record<PieceId, MulePiece>;

export const AREA = { w: 240, h: 160 };

export const SIZE: Record<PieceId, { w: number; h: number }> = {
  muleA: { w: CARD_W, h: COMP },
  muleB: { w: CARD_W, h: COMP },
  riders: { w: STRIP_W, h: COMP },
};

/** Position de départ, comme sur la carte imprimée : les deux mulets couchés l'un sous l'autre, les cavaliers à côté. */
export function initialState(): MuleState {
  return {
    muleA: { x: 70, y: 42, rot: 270 },
    muleB: { x: 70, y: 112, rot: 270 },
    riders: { x: 185, y: 78, rot: 0 },
  };
}

/** Angle ramené dans [0, 360[, arrondi au dixième de degré. */
export const norm = (deg: number) => ((Math.round(deg * 10) / 10) % 360 + 360) % 360;

/** Écart entre deux angles, entre 0 et 180°. */
export function angleGap(a: number, b: number): number {
  const d = Math.abs(norm(a) - norm(b));
  return d > 180 ? 360 - d : d;
}

/** Tolérance d'angle pour reconnaître la solution et pour l'aimantage. */
export const ANGLE_TOLERANCE = 4;
/** Lâchée à moins de ce nombre de degrés d'un angle droit, une carte tournée à la main s'y aligne. */
export const ANGLE_MAGNET = 8;

/** Aimantage d'angle : colle la rotation à l'angle droit le plus proche s'il est assez près. */
export function snapAngle(rot: number, magnet = ANGLE_MAGNET): number {
  const right = Math.round(rot / 90) * 90;
  return Math.abs(rot - right) <= magnet ? norm(right) : norm(rot);
}

const sameAxis = (a: number, b: number, tol = ANGLE_TOLERANCE) => Math.min(angleGap(a, b), angleGap(a, b + 180)) <= tol;

function offset(p: MulePiece, dx: number, dy: number) {
  const r = (p.rot * Math.PI) / 180;
  return { x: p.x + dx * Math.cos(r) - dy * Math.sin(r), y: p.y + dx * Math.sin(r) + dy * Math.cos(r) };
}

/** Tolérance de placement, en unités (une carte fait 50 × 100). */
export const TOLERANCE = 3;

const near = (a: { x: number; y: number }, b: { x: number; y: number }, tol = TOLERANCE) => Math.hypot(a.x - b.x, a.y - b.y) <= tol;

/**
 * Où doivent aller l'autre carte et la bande, d'après une carte de mulet.
 * Dans la solution, la carte « gauche » et l'autre carte tournée de 180° sont côte à côte,
 * et la bande des cavaliers recouvre leur jonction. Les deux cartes sont identiques.
 */
export function targetsFrom(left: MulePiece) {
  return {
    otherCard: { ...offset(left, CARD_W, 0), rot: norm(left.rot + 180) },
    riders: offset(left, CARD_W / 2, 0),
  };
}

export function isSolved(s: MuleState): boolean {
  for (const [left, right] of [
    [s.muleA, s.muleB],
    [s.muleB, s.muleA],
  ]) {
    const t = targetsFrom(left);
    const cardOk = angleGap(right.rot, t.otherCard.rot) <= ANGLE_TOLERANCE && near(right, t.otherCard);
    const ridersOk = sameAxis(s.riders.rot, left.rot) && near(s.riders, t.riders);
    if (cardOk && ridersOk) return true;
  }
  return false;
}

/** Aimantage : une pièce lâchée près de sa place par rapport à une autre s'y colle. */
export function snap(s: MuleState, id: PieceId, distance = 6): MulePiece {
  const p = s[id];
  const candidates: { x: number; y: number; rot: number }[] = [];
  if (id === 'riders') {
    for (const c of [s.muleA, s.muleB]) {
      for (const side of [1, -1]) {
        // La bande va sur le bord long d'une carte, d'un côté ou de l'autre
        const o = offset(c, (side * CARD_W) / 2, 0);
        if (sameAxis(p.rot, c.rot)) candidates.push({ ...o, rot: angleGap(p.rot, c.rot) <= 90 ? c.rot : norm(c.rot + 180) });
      }
    }
  } else {
    const other = id === 'muleA' ? s.muleB : s.muleA;
    if (angleGap(p.rot, other.rot + 180) <= ANGLE_TOLERANCE) {
      for (const side of [1, -1]) candidates.push({ ...offset(other, side * CARD_W, 0), rot: norm(other.rot + 180) });
    }
  }
  const best = candidates
    .map((c) => ({ c, d: Math.hypot(c.x - p.x, c.y - p.y) }))
    .filter((c) => c.d <= distance)
    .sort((a, b) => a.d - b.d)[0];
  return best ? { x: best.c.x, y: best.c.y, rot: best.c.rot } : p;
}

/** La solution, au centre de l'aire de jeu, cavaliers à l'endroit. */
export function solvedState(): MuleState {
  const left: MulePiece = { x: AREA.w / 2 - CARD_W / 2, y: AREA.h / 2, rot: 0 };
  const t = targetsFrom(left);
  return { muleA: left, muleB: { x: t.otherCard.x, y: t.otherCard.y, rot: t.otherCard.rot }, riders: { ...t.riders, rot: 0 } };
}
