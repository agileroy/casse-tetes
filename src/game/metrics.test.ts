import { describe, expect, it } from 'vitest';
import { elapsed, formatDuration, formTeams, teamMetrics } from './metrics';

describe('métriques', () => {
  it('compte les dons par joueur et le premier don', () => {
    const m = teamMetrics(
      [
        { t: 9000, type: 'give', seat: 1, to: 2, piece: '1a' },
        { t: 4000, type: 'give', seat: 0, to: 1, piece: '2a' },
        { t: 12000, type: 'give', seat: 0, to: 2, piece: '3a' },
      ],
      750000,
    );
    expect(m.gives).toBe(3);
    expect(m.firstGiveMs).toBe(4000);
    expect(m.perSeat[0]).toEqual({ given: 2, received: 0 });
    expect(m.perSeat[2]).toEqual({ given: 0, received: 2 });
    expect(m.doneMs).toBe(750000);
  });

  it('repère un carré juste puis défait', () => {
    const m = teamMetrics(
      [
        { t: 250000, type: 'valid', seat: 3 },
        { t: 362000, type: 'broken', seat: 3 },
        { t: 400000, type: 'valid', seat: 3 },
      ],
      null,
    );
    expect(m.broken).toEqual([{ seat: 3, validAt: 250000, brokenAt: 362000 }]);
  });

  it('formate une durée', () => {
    expect(formatDuration(750000)).toBe('12:30');
    expect(formatDuration(5000)).toBe('0:05');
  });

  it('exclut les pauses du temps écoulé', () => {
    const clock = { startedAt: 1000, pausedAt: 0, pausedTotal: 2000, endedAt: 0 };
    expect(elapsed(clock, 11000)).toBe(8000);
    expect(elapsed({ ...clock, pausedAt: 6000 }, 11000)).toBe(3000);
  });
});

describe('équipes', () => {
  it('forme 2 équipes de 5 et 2 observateurs pour 12 participants', () => {
    const uids = Array.from({ length: 12 }, (_, i) => `u${i}`);
    const teams = formTeams(uids);
    expect(teams).toHaveLength(2);
    expect(teams.every((t) => t.members.length === 5)).toBe(true);
    expect(teams.flatMap((t) => t.observers)).toHaveLength(2);
    expect(new Set(teams.flatMap((t) => [...t.members, ...t.observers])).size).toBe(12);
  });

  it('ne forme aucune équipe sous 5 participants', () => {
    expect(formTeams(['a', 'b', 'c', 'd'])).toEqual([]);
  });
});
