import { area, signedArea } from './polygon';
import type { Point, Poly } from './types';

/**
 * Intersection de deux polygones convexes (Sutherland-Hodgman).
 * Plus robuste qu'une bibliothèque de booléens générale face aux bords presque confondus,
 * fréquents ici puisque les pièces se touchent bord à bord.
 */
export function convexIntersectionArea(subject: Poly, clip: Poly): number {
  const ccw = (p: Poly) => (signedArea(p) < 0 ? [...p].reverse() : p);
  let out: Point[] = ccw(subject);
  const c = ccw(clip);
  for (let i = 0; i < c.length && out.length; i++) {
    const a = c[i];
    const b = c[(i + 1) % c.length];
    const side = (p: Point) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
    const input = out;
    out = [];
    for (let j = 0; j < input.length; j++) {
      const p = input[j];
      const q = input[(j + 1) % input.length];
      const sp = side(p);
      const sq = side(q);
      if (sp >= 0) out.push(p);
      if ((sp >= 0) !== (sq >= 0)) {
        const t = sp / (sp - sq);
        out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]);
      }
    }
  }
  return out.length >= 3 ? area(out) : 0;
}

/** Aire de recouvrement entre deux pièces données par leurs parties convexes. */
export function partsOverlap(a: Poly[], b: Poly[]): number {
  let s = 0;
  for (const pa of a) for (const pb of b) s += convexIntersectionArea(pa, pb);
  return s;
}
