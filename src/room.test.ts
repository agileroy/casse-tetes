import { beforeEach, describe, expect, test, vi } from 'vitest';

// Base temps réel simulée en mémoire : le mode équipe est testé sans Firebase.
const fake = vi.hoisted(() => {
  const state = { tree: {} as Record<string, any>, now: 1_000_000, pushed: 0 };
  const parts = (p: string) => p.split('/').filter(Boolean);
  const read = (p: string) => parts(p).reduce<any>((n, k) => (n == null ? undefined : n[k]), state.tree);
  const write = (p: string, v: unknown) => {
    const ks = parts(p); let n = state.tree;
    for (const k of ks.slice(0, -1)) n = n[k] ??= {};
    if (v === null || v === undefined) delete n[ks[ks.length - 1]]; else n[ks[ks.length - 1]] = structuredClone(v);
  };
  return { state, read, write };
});

vi.mock('./firebase', () => ({ db: {}, serverNow: () => fake.state.now }));
vi.mock('firebase/database', () => ({
  ref: (_db: unknown, path: string) => ({ path }),
  get: async (r: { path: string }) => ({ exists: () => fake.read(r.path) !== undefined, val: () => fake.read(r.path) }),
  // Comme les règles de la base : on ne remplace pas l'animateur d'une salle qui existe déjà.
  set: async (r: { path: string }, v: unknown) => {
    if (r.path.endsWith('/facilitator') && fake.read(r.path) !== undefined) throw new Error('PERMISSION_DENIED');
    fake.write(r.path, v);
  },
  update: async (r: { path: string }, v: Record<string, unknown>) => { for (const [k, x] of Object.entries(v)) fake.write(`${r.path}/${k}`, x); },
  push: async (r: { path: string }, v: unknown) => fake.write(`${r.path}/e${fake.state.pushed++}`, v),
  runTransaction: async (r: { path: string }, fn: (cur: any) => any) => {
    const next = fn(structuredClone(fake.read(r.path) ?? null));
    if (next === undefined) return { committed: false };
    fake.write(r.path, next); return { committed: true };
  },
  onValue: () => () => undefined,
  onDisconnect: () => ({ set: async () => undefined }),
}));

import * as R from './room';

const room = (code = 'ABCD') => {
  const v = fake.read(`fsRooms/${code}`);
  const teams: Record<string, R.Team> = {};
  for (const [id, t] of Object.entries<any>(v.teams ?? {})) teams[id] = { seats: t.seats ?? {}, members: t.members ?? {}, observers: t.observers ?? {}, doneMs: t.doneMs, manual: t.manual };
  return { code, facilitator: v.facilitator, createdAt: v.createdAt ?? 0, status: v.status ?? 'lobby', clock: v.clock ?? null, participants: v.participants ?? {}, teams } as R.Room;
};

beforeEach(() => {
  fake.state.tree = { fsRooms: { ABCD: { facilitator: 'anim', status: 'lobby', participants: {} } } };
  fake.state.now = 1_000_000;
});

describe('salle et participants', () => {
  test('le code ne garde que des lettres majuscules', () => {
    expect(R.normalizeCode(' ab-c d1 ')).toBe('ABCD');
    expect(R.teamLabel('t2')).toBe('Équipe 3');
  });

  test("rejoindre deux fois garde l'heure d'arrivée, et le pseudo est unique sans tenir compte de la casse", async () => {
    await R.joinRoom('ABCD', 'u1', 'Léa');
    fake.state.now += 5000;
    await R.joinRoom('ABCD', 'u1', 'Léa B');
    expect(fake.read('fsRooms/ABCD/participants/u1')).toEqual({ name: 'Léa B', joinedAt: 1_000_000, online: true });
    expect(R.nameTaken(room(), 'u2', ' léa b ')).toBe(true);
    expect(R.nameTaken(room(), 'u1', 'Léa B')).toBe(false);
  });
});

describe('équipes', () => {
  const join12 = async () => { for (let i = 0; i < 12; i++) await R.joinRoom('ABCD', `u${i}`, `P${i}`); await R.joinRoom('ABCD', 'anim', 'Animateur'); };

  test("12 participants : deux équipes de 5, deux observateurs, l'animateur ne joue pas", async () => {
    await join12();
    await R.formTeamsNow(room());
    const r = room();
    expect(Object.keys(r.teams)).toEqual(['t0', 't1']);
    for (const t of Object.values(r.teams)) {
      expect(Object.keys(t.seats)).toHaveLength(5);
      for (const [seat, uid] of Object.entries(t.seats)) expect(t.members[uid]).toBe(Number(seat));
    }
    const everyone = Object.values(r.teams).flatMap((t) => [...Object.keys(t.members), ...Object.keys(t.observers)]);
    expect(everyone.sort()).toEqual(Array.from({ length: 12 }, (_, i) => `u${i}`).sort());
    expect(R.whereIs(r, 'anim')).toEqual({ team: null, seat: null });
  });

  test("un observateur prend la place d'un joueur absent, qui devient observateur", async () => {
    await join12();
    await R.formTeamsNow(room());
    let r = room();
    const [obs] = Object.keys(r.teams.t0.observers);
    const absent = r.teams.t0.seats['2'];
    await R.seatObserver(r, 't0', 2, obs);
    r = room();
    expect(R.whereIs(r, obs)).toEqual({ team: 't0', seat: 2 });
    expect(R.whereIs(r, absent)).toEqual({ team: 't0', seat: null });
  });
});

describe('partie', () => {
  const ready = async () => {
    for (let i = 0; i < 5; i++) await R.joinRoom('ABCD', `u${i}`, `P${i}`);
    await R.formTeamsNow(room());
    await R.startGame(room());
  };

  test('le départ distribue 15 pièces, 3 par joueur, et lance le chrono', async () => {
    await ready();
    const pieces = fake.read('fsBoards/ABCD/t0/pieces');
    expect(Object.keys(pieces)).toHaveLength(15);
    const perSeat = [0, 1, 2, 3, 4].map((s) => Object.values<any>(pieces).filter((p) => p.owner === s).length);
    expect(perSeat).toEqual([3, 3, 3, 3, 3]);
    expect(room().status).toBe('playing');
    expect(room().clock?.startedAt).toBe(1_000_000);
  });

  test("un don est définitif : impossible de donner une pièce qu'on n'a plus", async () => {
    await ready();
    const [id] = Object.entries<any>(fake.read('fsBoards/ABCD/t0/pieces')).find(([, p]) => p.owner === 0)!;
    fake.state.now += 12_000;
    expect(await R.givePiece(room(), 't0', id, 0, 1, { x: 1, y: 2, z: 3 })).toBe(true);
    expect(fake.read(`fsBoards/ABCD/t0/pieces/${id}`).owner).toBe(1);
    expect(await R.givePiece(room(), 't0', id, 0, 2, { x: 1, y: 2, z: 3 })).toBe(false);
    const events = Object.values<any>(fake.read('fsBoards/ABCD/t0/events'));
    expect(events).toEqual([{ t: 12_000, type: 'give', seat: 0, to: 1, piece: id }]);
  });

  test('la pause ne compte pas dans le temps, et la victoire est écrite une seule fois', async () => {
    await ready();
    fake.state.now += 10_000; await R.pauseGame(room());
    fake.state.now += 60_000; await R.resumeGame(room());
    fake.state.now += 5_000;
    expect(R.gameTime(room())).toBe(15_000);
    await R.markDone(room(), 't0', true);
    fake.state.now += 5_000;
    await R.markDone(room(), 't0');
    expect(room().teams.t0.doneMs).toBe(15_000);
    expect(room().teams.t0.manual).toBe(true);
  });

  test('fin de partie pendant une pause, puis retour à la salle d\'attente avec les mêmes équipes', async () => {
    await ready();
    fake.state.now += 10_000; await R.pauseGame(room());
    fake.state.now += 20_000; await R.finishGame(room());
    const c = room().clock!;
    expect([room().status, c.pausedAt, c.pausedTotal]).toEqual(['finished', 0, 20_000]);
    await R.backToLobby(room());
    expect(room().status).toBe('lobby');
    expect(fake.read('fsBoards/ABCD')).toBeUndefined();
    expect(Object.keys(room().teams.t0.seats)).toHaveLength(5);
  });
});

describe('création de salle et petites écritures', () => {
  test("un code déjà pris est retiré au sort à nouveau ; la salle s'ouvre en salle d'attente", async () => {
    const seq = [0, 0, 0, 0, 0.99, 0.99, 0.99, 0.99]; // tire AAAA (déjà prise), puis ZZZZ
    fake.state.tree.fsRooms.AAAA = { facilitator: 'autre' };
    const spy = vi.spyOn(Math, 'random').mockImplementation(() => seq.shift() ?? 0.5);
    const code = await R.createRoom('anim2');
    spy.mockRestore();
    expect(code).toBe('ZZZZ');
    expect(fake.read('fsRooms/AAAA/facilitator')).toBe('autre');
    expect(fake.read('fsRooms/ZZZZ')).toEqual({ facilitator: 'anim2', createdAt: 1_000_000, status: 'lobby' });
    expect(await R.roomExists('ZZZZ')).toBe(true);
    expect(await R.roomExists('QQQQ')).toBe(false);
  });

  test('après dix codes déjà pris, un message clair', async () => {
    fake.state.tree.fsRooms.AAAA = { facilitator: 'autre' };
    const spy = vi.spyOn(Math, 'random').mockReturnValue(0);
    await expect(R.createRoom('anim2')).rejects.toThrow(/Impossible de créer une salle/);
    spy.mockRestore();
  });

  test("déplacer une pièce n'écrit que ses champs ; un événement est journalisé sans champ vide", async () => {
    fake.state.tree.fsBoards = { ABCD: { t0: { pieces: { p1: { owner: 2, x: 0, y: 0, z: 1, rot: 0, flip: false } } } } };
    await R.movePiece('ABCD', 't0', 'p1', { x: 4, y: 5, rot: 90 });
    expect(fake.read('fsBoards/ABCD/t0/pieces/p1')).toEqual({ owner: 2, x: 4, y: 5, z: 1, rot: 90, flip: false });
    await R.logEvent(room(), 't0', { t: 500, type: 'valid', seat: 2, to: undefined, piece: undefined } as any);
    expect(Object.values<any>(fake.read('fsBoards/ABCD/t0/events'))).toEqual([{ t: 500, type: 'valid', seat: 2 }]);
  });

  test("un observateur ne suit qu'une seule équipe à la fois, et peut n'en suivre aucune", async () => {
    for (let i = 0; i < 12; i++) await R.joinRoom('ABCD', `u${i}`, `P${i}`);
    await R.formTeamsNow(room());
    const [obs] = Object.keys(room().teams.t0.observers);
    await R.setObserverTeam(room(), obs, 't1');
    expect(Object.keys(room().teams.t1.observers)).toContain(obs);
    expect(Object.keys(room().teams.t0.observers)).not.toContain(obs);
    await R.setObserverTeam(room(), obs, null);
    expect(Object.values(room().teams).some((t) => obs in t.observers)).toBe(false);
  });
});
