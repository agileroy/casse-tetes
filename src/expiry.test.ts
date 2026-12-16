import { describe, expect, it } from 'vitest';
import { expiredRooms, ROOM_TTL_MS } from './expiry';

const NOW = 1_800_000_000_000;
const OLD = NOW - ROOM_TTL_MS - 1;
const RECENT = NOW - ROOM_TTL_MS + 60_000;

describe('expiredRooms (ménage de l’appareil de l’animateur)', () => {
  it('efface les salles de plus de 30 jours et oublie les salles disparues', () => {
    expect(expiredRooms({ AAAA: OLD, BBBB: RECENT, CCCC: null }, NOW)).toEqual({ drop: ['AAAA'], forget: ['AAAA', 'CCCC'] });
  });
  it('rien à faire pour des salles récentes', () => {
    expect(expiredRooms({ AAAA: RECENT }, NOW)).toEqual({ drop: [], forget: [] });
  });
});
