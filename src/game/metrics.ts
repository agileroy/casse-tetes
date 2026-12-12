export type EventType = 'give' | 'valid' | 'broken';

/** Événement de partie. t : temps de jeu écoulé (ms, pauses exclues). */
export interface GameEvent {
  t: number;
  type: EventType;
  /** Place du joueur concerné (donneur pour un don, propriétaire de la zone sinon). */
  seat: number;
  /** Place du receveur, pour un don. */
  to?: number;
  piece?: string;
}

export interface TeamMetrics {
  doneMs: number | null;
  firstGiveMs: number | null;
  gives: number;
  perSeat: { given: number; received: number }[];
  /** Carrés justes puis défaits, dans l'ordre. */
  broken: { seat: number; validAt: number; brokenAt: number }[];
}

export function teamMetrics(events: GameEvent[], doneMs: number | null, seats = 5): TeamMetrics {
  const sorted = [...events].sort((a, b) => a.t - b.t);
  const perSeat = Array.from({ length: seats }, () => ({ given: 0, received: 0 }));
  const validSince: (number | null)[] = Array(seats).fill(null);
  const broken: TeamMetrics['broken'] = [];
  let firstGiveMs: number | null = null;
  let gives = 0;
  for (const e of sorted) {
    if (e.type === 'give') {
      gives += 1;
      if (firstGiveMs === null) firstGiveMs = e.t;
      if (perSeat[e.seat]) perSeat[e.seat].given += 1;
      if (e.to !== undefined && perSeat[e.to]) perSeat[e.to].received += 1;
    } else if (e.type === 'valid') {
      if (validSince[e.seat] === null) validSince[e.seat] = e.t;
    } else if (e.type === 'broken') {
      const since = validSince[e.seat];
      if (since !== null) broken.push({ seat: e.seat, validAt: since, brokenAt: e.t });
      validSince[e.seat] = null;
    }
  }
  return { doneMs, firstGiveMs, gives, perSeat, broken };
}

/** 754 000 ms → « 12:34 ». */
export function formatDuration(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export interface Clock {
  startedAt: number;
  pausedAt: number;
  pausedTotal: number;
  endedAt: number;
}

/** Temps de jeu écoulé, pauses exclues. */
export function elapsed(clock: Clock | null, now: number): number {
  if (!clock || !clock.startedAt) return 0;
  const end = clock.endedAt || clock.pausedAt || now;
  return Math.max(0, end - clock.startedAt - (clock.pausedTotal || 0));
}

/** Équipes de 5 tirées au hasard ; le surplus devient observateur, réparti entre les équipes. */
export function formTeams(uids: string[], rng: () => number = Math.random): { members: string[]; observers: string[] }[] {
  const a = [...uids];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  const count = Math.floor(a.length / 5);
  const teams = Array.from({ length: count }, (_, t) => ({ members: a.slice(t * 5, t * 5 + 5), observers: [] as string[] }));
  a.slice(count * 5).forEach((uid, i) => teams[i % count]?.observers.push(uid));
  return teams;
}
