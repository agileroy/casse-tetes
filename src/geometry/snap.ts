import { partsOverlap } from './clip';
import { normalizeAngle, placedPiece, Pose, rotatePoint } from './transform';
import type { Point, Poly } from './types';

/**
 * Aimantage bord à bord : quand on lâche une pièce près d'une autre pièce de sa zone,
 * un bord presque parallèle et proche se colle à celui de l'autre pièce, et les coins proches s'alignent.
 * Il ne dit rien de la solution : n'importe quels bords s'attirent, comme du carton qu'on pousse.
 */
export const SNAP = {
  angle: 8, // degrés
  distance: 1.2, // unités
  slide: 1.0, // alignement des coins le long du bord
  minContact: 0.8, // longueur minimale de contact entre les bords
};

const DEG = 180 / Math.PI;

function edges(p: Poly): [Point, Point][] {
  return p.map((a, i) => [a, p[(i + 1) % p.length]]);
}

/** Écart d'angle entre deux droites, ramené dans ]-90, 90]. */
function lineAngleDiff(from: number, to: number): number {
  let d = (to - from) % 180;
  if (d > 90) d -= 180;
  if (d <= -90) d += 180;
  return d;
}

export interface Neighbor {
  id: string;
  pose: Pose;
}

export function snapPose(id: string, pose: Pose, neighbors: Neighbor[]): Pose {
  const moving = placedPiece(id, pose).poly;
  const others = neighbors.map((n) => placedPiece(n.id, n.pose));
  let best: { pose: Pose; cost: number } | null = null;

  for (const [a1, a2] of edges(moving)) {
    const angA = Math.atan2(a2[1] - a1[1], a2[0] - a1[0]) * DEG;
    for (let k = 0; k < others.length; k++) {
      for (const [b1, b2] of edges(others[k].poly)) {
        const lenB = Math.hypot(b2[0] - b1[0], b2[1] - b1[1]);
        if (lenB < 1e-6) continue;
        const angB = Math.atan2(b2[1] - b1[1], b2[0] - b1[0]) * DEG;
        const dRot = lineAngleDiff(angA, angB);
        if (Math.abs(dRot) > SNAP.angle) continue;

        // Bord de la pièce mobile après rotation autour de son centre
        const rotAbout = (p: Point): Point => {
          const [rx, ry] = rotatePoint([p[0] - pose.x, p[1] - pose.y], dRot);
          return [pose.x + rx, pose.y + ry];
        };
        const p1 = rotAbout(a1);
        const p2 = rotAbout(a2);
        const u: Point = [(b2[0] - b1[0]) / lenB, (b2[1] - b1[1]) / lenB];
        const n: Point = [-u[1], u[0]];
        const mid: Point = [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2];
        const dist = (mid[0] - b1[0]) * n[0] + (mid[1] - b1[1]) * n[1];
        if (Math.abs(dist) > SNAP.distance) continue;

        // Contact : recouvrement des projections sur le bord fixe
        const proj = (p: Point) => (p[0] - b1[0]) * u[0] + (p[1] - b1[1]) * u[1];
        const s1 = proj(p1);
        const s2 = proj(p2);
        const lo = Math.max(Math.min(s1, s2), 0);
        const hi = Math.min(Math.max(s1, s2), lenB);
        if (hi - lo < SNAP.minContact) continue;

        // Alignement des coins proches le long du bord
        let slide = 0;
        let bestSlide = SNAP.slide;
        for (const s of [s1, s2]) {
          for (const t of [0, lenB]) {
            if (Math.abs(t - s) < bestSlide) {
              bestSlide = Math.abs(t - s);
              slide = t - s;
            }
          }
        }

        const next: Pose = {
          ...pose,
          rot: normalizeAngle(pose.rot + dRot),
          x: pose.x - dist * n[0] + slide * u[0],
          y: pose.y - dist * n[1] + slide * u[1],
        };
        const placed = placedPiece(id, next);
        if (others.some((o) => partsOverlap(placed.parts, o.parts) > 0.3)) continue;
        const cost = Math.abs(dRot) / SNAP.angle + Math.abs(dist) / SNAP.distance + Math.abs(slide);
        if (!best || cost < best.cost) best = { pose: next, cost };
      }
    }
  }
  return best ? best.pose : pose;
}
