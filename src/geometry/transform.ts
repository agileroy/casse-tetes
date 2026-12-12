import { PIECES } from './pieces';
import type { PieceState, Placed, Point, Poly } from './types';

export type Pose = Pick<PieceState, 'x' | 'y' | 'rot' | 'flip'>;

export function rotatePoint([x, y]: Point, deg: number): Point {
  const r = (deg * Math.PI) / 180;
  const c = Math.cos(r);
  const s = Math.sin(r);
  return [x * c - y * s, x * s + y * c];
}

/** Contour d'une pièce posée sur la table (repère de la zone, y vers le bas). */
function place(poly: Poly, pose: Pose): Poly {
  return poly.map(([lx, ly]) => {
    const [rx, ry] = rotatePoint([pose.flip ? -lx : lx, ly], pose.rot);
    return [pose.x + rx, pose.y + ry] as Point;
  });
}

export function placedPolygon(id: string, pose: Pose): Poly {
  return place(PIECES[id].local, pose);
}

export function placedPiece(id: string, pose: Pose): Placed {
  return { poly: place(PIECES[id].local, pose), parts: PIECES[id].localParts.map((p) => place(p, pose)) };
}

export function normalizeAngle(deg: number): number {
  const a = deg % 360;
  return a < 0 ? a + 360 : a;
}
