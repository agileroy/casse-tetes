import { describe, expect, it } from 'vitest';
import { fromZone, LAYOUTS, toZone, zoneRect } from './layout';

const overlap = (a: ReturnType<typeof zoneRect>, b: ReturnType<typeof zoneRect>) =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

describe('dispositions de la table', () => {
  for (const layout of Object.values(LAYOUTS)) {
    it(`${layout.name} : 5 zones dans la vue, sans chevauchement, place pour les pseudos`, () => {
      expect(layout.zones).toHaveLength(5);
      const rects = layout.zones.map(zoneRect);
      for (const r of rects) {
        expect(r.x).toBeGreaterThanOrEqual(layout.view.x);
        expect(r.y - layout.label).toBeGreaterThanOrEqual(layout.view.y);
        expect(r.x + r.w).toBeLessThanOrEqual(layout.view.x + layout.view.w);
        expect(r.y + r.h).toBeLessThanOrEqual(layout.view.y + layout.view.h);
      }
      for (let i = 0; i < 5; i++)
        for (let j = i + 1; j < 5; j++) {
          // On compte aussi la ligne du pseudo au-dessus de chaque zone
          const a = { ...rects[i], y: rects[i].y - layout.label, h: rects[i].h + layout.label };
          const b = { ...rects[j], y: rects[j].y - layout.label, h: rects[j].h + layout.label };
          expect(overlap(a, b), `${layout.name} zones ${i} et ${j}`).toBe(false);
        }
    });
  }

  it('l’anneau garde le trou central hors des zones', () => {
    const { hole, zones } = LAYOUTS.ring;
    for (const z of zones) {
      const r = zoneRect(z);
      const hx = { x: hole!.cx - hole!.rx, y: hole!.cy - hole!.ry, w: 2 * hole!.rx, h: 2 * hole!.ry };
      expect(overlap(r, hx)).toBe(false);
    }
  });

  it('sa propre zone est la plus grande', () => {
    for (const l of [LAYOUTS.band, LAYOUTS.ring]) expect(l.zones[0].s).toBeGreaterThan(Math.max(...l.zones.slice(1).map((z) => z.s)));
  });

  it('convertit aller-retour entre zone et vue', () => {
    const z = LAYOUTS.band.zones[2];
    const p = fromZone(z, 12.5, 7);
    const back = toZone(z, p.x, p.y);
    expect(back.x).toBeCloseTo(12.5);
    expect(back.y).toBeCloseTo(7);
  });
});
