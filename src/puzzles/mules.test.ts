import { describe, expect, it } from 'vitest';
import { initialState, isSolved, MuleState, snap, snapAngle, solvedState, targetsFrom } from './mules';

const turn = (s: MuleState, deg: number, cx = 120, cy = 80): MuleState => {
  const r = (deg * Math.PI) / 180;
  const out = {} as MuleState;
  for (const [k, p] of Object.entries(s)) {
    const dx = p.x - cx;
    const dy = p.y - cy;
    out[k as keyof MuleState] = { x: cx + dx * Math.cos(r) - dy * Math.sin(r), y: cy + dx * Math.sin(r) + dy * Math.cos(r), rot: (p.rot + deg) % 360 };
  }
  return out;
};

describe('casse-tête des mulets', () => {
  it('n’est pas résolu au départ', () => {
    expect(isSolved(initialState())).toBe(false);
  });

  it('reconnaît la solution, quelle que soit son orientation', () => {
    for (const deg of [0, 90, 180, 270]) expect(isSolved(turn(solvedState(), deg))).toBe(true);
  });

  it('accepte les deux cartes échangées et la bande retournée', () => {
    const s = solvedState();
    expect(isSolved({ ...s, muleA: s.muleB, muleB: s.muleA })).toBe(true);
    expect(isSolved({ ...s, riders: { ...s.riders, rot: 180 } })).toBe(true);
  });

  it('refuse les deux cartes dans le même sens', () => {
    const s = solvedState();
    expect(isSolved({ ...s, muleB: { ...s.muleB, rot: s.muleA.rot } })).toBe(false);
  });

  it('refuse la bande en travers ou à côté de la jonction', () => {
    const s = solvedState();
    expect(isSolved({ ...s, riders: { ...s.riders, rot: 90 } })).toBe(false);
    expect(isSolved({ ...s, riders: { ...s.riders, x: s.riders.x + 10 } })).toBe(false);
  });

  it('tolère un placement à 2 unités près', () => {
    const s = solvedState();
    expect(isSolved({ ...s, muleB: { ...s.muleB, x: s.muleB.x + 1.5, y: s.muleB.y - 1 } })).toBe(true);
  });

  it('aimante une carte lâchée près de sa place', () => {
    const s = solvedState();
    const t = targetsFrom(s.muleA).otherCard;
    const dropped = { ...s, muleB: { ...s.muleB, x: t.x + 4, y: t.y - 3 } };
    const snapped = snap(dropped, 'muleB');
    expect(snapped.x).toBeCloseTo(t.x);
    expect(snapped.y).toBeCloseTo(t.y);
  });

  it('n’aimante pas une carte dans le mauvais sens', () => {
    const s = solvedState();
    const dropped = { ...s, muleB: { ...s.muleB, rot: s.muleA.rot, x: s.muleB.x + 2 } };
    expect(snap(dropped, 'muleB')).toEqual(dropped.muleB);
  });

  it('accepte une rotation à la main presque droite, et aligne la carte à l’aimantage', () => {
    const s = solvedState();
    expect(isSolved({ ...s, muleB: { ...s.muleB, rot: s.muleB.rot + 3 } })).toBe(true);
    expect(isSolved({ ...s, muleB: { ...s.muleB, rot: s.muleB.rot + 12 } })).toBe(false);
    const t = targetsFrom(s.muleA).otherCard;
    const snapped = snap({ ...s, muleB: { x: t.x + 3, y: t.y, rot: t.rot - 2.5 } }, 'muleB');
    expect(snapped.rot).toBeCloseTo(t.rot);
    expect(snapped.x).toBeCloseTo(t.x);
  });

  it('aligne un angle proche d’un angle droit, laisse les autres', () => {
    expect(snapAngle(86.5)).toBe(90);
    expect(snapAngle(-5)).toBe(0);
    expect(snapAngle(357)).toBe(0);
    expect(snapAngle(45)).toBe(45);
  });
});
