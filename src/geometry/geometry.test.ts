import { describe, expect, it } from 'vitest';
import { dealHands, dealPieces, dealShades, handCouldBeSquare } from './deal';
import { PIECE_DEFS, PIECES, SQUARE_AREA } from './pieces';
import { area } from './polygon';
import { partsOverlap } from './clip';
import { snapPose } from './snap';
import { placedPiece, placedPolygon, Pose, rotatePoint } from './transform';
import type { Placed, Poly } from './types';
import { checkSquare } from './validate';

/** Rng déterministe (mulberry32). */
function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pose d'une pièce dans son carré d'origine, l'ensemble tourné de theta autour de (cx, cy), éventuellement en miroir. */
function solvedPose(id: string, theta: number, flip = false, cx = 27, cy = 15): Pose {
  const [hx, hy] = PIECES[id].home;
  const rel: [number, number] = [(flip ? 12 - hx : hx) - 6, hy - 6];
  const [rx, ry] = rotatePoint(rel, theta);
  return { x: cx + rx, y: cy + ry, rot: theta, flip };
}

function squarePolys(square: number, theta: number, flip = false): Placed[] {
  return PIECE_DEFS.filter((d) => d.square === square).map((d) => placedPiece(d.id, solvedPose(d.id, theta, flip)));
}

describe('pièces', () => {
  it('compte 15 pièces, 3 par carré', () => {
    expect(PIECE_DEFS).toHaveLength(15);
    for (let s = 1; s <= 5; s++) expect(PIECE_DEFS.filter((d) => d.square === s)).toHaveLength(3);
  });

  it('chaque carré d’origine a une aire de 144 et ses pièces ne se recouvrent pas', () => {
    for (let s = 1; s <= 5; s++) {
      const polys = PIECE_DEFS.filter((d) => d.square === s).map((d) => ({ poly: d.outline, parts: d.parts ?? [d.outline] }));
      expect(polys.reduce((a, p) => a + area(p.poly), 0)).toBeCloseTo(SQUARE_AREA);
      const c = checkSquare(polys);
      expect(c.ok).toBe(true);
      expect(c.overlap).toBeLessThan(1e-6);
    }
  });

  it('conserve l’aire après rotation et miroir', () => {
    for (const d of PIECE_DEFS) {
      const p = placedPolygon(d.id, { x: 10, y: 10, rot: 37, flip: true });
      expect(area(p)).toBeCloseTo(area(d.outline));
    }
  });
});

describe('validation d’un carré', () => {
  it('reconnaît les 5 carrés tournés de 0 à 359° par pas de 7°, avec et sans miroir', () => {
    for (let s = 1; s <= 5; s++) {
      for (let theta = 0; theta < 360; theta += 7) {
        expect(checkSquare(squarePolys(s, theta)).ok, `carré ${s} à ${theta}°`).toBe(true);
        expect(checkSquare(squarePolys(s, theta, true)).ok, `carré ${s} miroir à ${theta}°`).toBe(true);
      }
    }
  });

  it('accepte un placement légèrement imparfait', () => {
    const polys = PIECE_DEFS.filter((d) => d.square === 2).map((d, i) => {
      const pose = solvedPose(d.id, 17);
      return placedPiece(d.id, i === 0 ? { ...pose, x: pose.x + 0.1, rot: pose.rot + 1 } : pose);
    });
    expect(checkSquare(polys).ok).toBe(true);
  });

  it('refuse une pièce nettement décalée', () => {
    const polys = PIECE_DEFS.filter((d) => d.square === 2).map((d, i) => {
      const pose = solvedPose(d.id, 0);
      return placedPiece(d.id, i === 0 ? { ...pose, x: pose.x - 1.5 } : pose);
    });
    expect(checkSquare(polys).ok).toBe(false);
  });

  it('refuse un rectangle de même aire (9 × 16)', () => {
    const rect: Poly = [[0, 0], [16, 0], [16, 9], [0, 9]];
    expect(checkSquare([{ poly: rect, parts: [rect] }]).ok).toBe(false);
  });

  it('refuse un carré juste avec une pièce en trop', () => {
    const polys = squarePolys(1, 0);
    polys.push(placedPiece('4a', { x: 45, y: 15, rot: 0, flip: false }));
    expect(checkSquare(polys).ok).toBe(false);
  });

  it('refuse des pièces superposées dont l’aire totale vaut 144', () => {
    const big = placedPiece('3a', { x: 20, y: 15, rot: 0, flip: false });
    const big2 = placedPiece('5c', { x: 20, y: 15, rot: 0, flip: false });
    expect(checkSquare([big, big2]).ok).toBe(false);
  });

  it('reconnaît un carré formé avec d’autres pièces que la solution', () => {
    // 1c + 4a (identique à 1a) + 1b
    const polys = [
      placedPiece('1c', solvedPose('1c', 0)),
      placedPiece('4a', solvedPose('1a', 0)),
      placedPiece('1b', solvedPose('1b', 0)),
    ];
    expect(checkSquare(polys).ok).toBe(true);
  });
});

describe('tirage', () => {
  it('ne donne jamais une main qui pourrait former un carré, et répartit toutes les pièces partout', () => {
    const r = rng(42);
    const seen: Record<string, Set<number>> = {};
    for (let i = 0; i < 1000; i++) {
      const hands = dealHands(r);
      expect(hands.flat().sort()).toEqual(PIECE_DEFS.map((d) => d.id).sort());
      hands.forEach((h, seat) => {
        expect(h).toHaveLength(3);
        expect(handCouldBeSquare(h)).toBe(false);
        for (const id of h) (seen[id] ??= new Set()).add(seat);
      });
    }
    for (const d of PIECE_DEFS) expect(seen[d.id].size).toBe(5);
  });

  it('écarte les carrés d’origine', () => {
    for (let s = 1; s <= 5; s++) expect(handCouldBeSquare(PIECE_DEFS.filter((d) => d.square === s).map((d) => d.id))).toBe(true);
  });

  it('tire de 6 à 9 pièces de chaque teinte', () => {
    const r = rng(7);
    for (let i = 0; i < 500; i++) {
      const shades = Object.values(dealShades(r));
      const light = shades.filter((s) => s === 'clair').length;
      expect(light).toBeGreaterThanOrEqual(6);
      expect(light).toBeLessThanOrEqual(9);
    }
  });

  it('pose les 15 pièces dans les zones, 3 par joueur', () => {
    const pieces = dealPieces(rng(3));
    expect(Object.keys(pieces)).toHaveLength(15);
    for (let s = 0; s < 5; s++) expect(Object.values(pieces).filter((p) => p.owner === s)).toHaveLength(3);
  });
});

describe('aimantage bord à bord', () => {
  it('colle un bord presque aligné et proche', () => {
    const fixed: Pose = solvedPose('2c', 0);
    const target = solvedPose('2a', 0);
    const near: Pose = { ...target, x: target.x - 0.6, y: target.y + 0.4, rot: 4 };
    const snapped = snapPose('2a', near, [{ id: '2c', pose: fixed }]);
    expect(snapped.rot % 360).toBeCloseTo(0, 5);
    expect(snapped.x).toBeCloseTo(target.x, 5);
    expect(snapped.y).toBeCloseTo(target.y, 5);
  });

  it('ne bouge pas une pièce éloignée', () => {
    const pose: Pose = { x: 45, y: 15, rot: 30, flip: false };
    expect(snapPose('2a', pose, [{ id: '2c', pose: solvedPose('2c', 0) }])).toEqual(pose);
  });

  it('ne fait jamais chevaucher deux pièces', () => {
    const fixed = solvedPose('1c', 0);
    const r = rng(11);
    for (let i = 0; i < 200; i++) {
      const pose: Pose = { x: 20 + r() * 14, y: 8 + r() * 14, rot: r() * 360, flip: r() < 0.5 };
      const s = snapPose('1b', pose, [{ id: '1c', pose: fixed }]);
      if (s !== pose) {
        expect(partsOverlap(placedPiece('1b', s).parts, placedPiece('1c', fixed).parts)).toBeLessThan(0.31);
      }
    }
  });
});
