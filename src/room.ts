import { get, onDisconnect, onValue, push, ref, runTransaction, set, update } from 'firebase/database';
import { useEffect, useState } from 'react';
import { dealPieces } from './geometry/deal';
import type { Pieces, PieceState } from './geometry/types';
import { Clock, elapsed, formTeams, GameEvent } from './game/metrics';
import { db, serverNow } from './firebase';
import { expiredRooms } from './expiry';

export { ROOM_TTL_MS, expiredRooms } from './expiry';

/**
 * Données dans le projet Firebase partagé limit-wip-vleroy :
 * - fsRooms/$code : salle (animateur, statut, chrono, participants, équipes) ;
 * - fsBoards/$code/$team : table d'une équipe (pièces, événements), lue seulement par ses membres et l'animateur.
 */
export type Status = 'lobby' | 'playing' | 'paused' | 'finished';

export interface Participant {
  name: string;
  joinedAt: number;
  online?: boolean;
}

export interface Team {
  /** Place (0 à 4) → uid. */
  seats: Record<string, string>;
  /** uid → place. */
  members: Record<string, number>;
  observers: Record<string, boolean>;
  doneMs?: number;
  manual?: boolean;
}

export interface Room {
  code: string;
  facilitator: string;
  createdAt: number;
  status: Status;
  clock: Clock | null;
  participants: Record<string, Participant>;
  teams: Record<string, Team>;
}

export interface Board {
  pieces: Pieces;
  events: GameEvent[];
}

export function normalizeCode(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z]/g, '');
}

export function roomUrl(code: string): string {
  return `${location.origin}${location.pathname}#/r/${code}`;
}

function randomCode(): string {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  let c = '';
  for (let i = 0; i < 4; i++) c += letters[Math.floor(Math.random() * letters.length)];
  return c;
}

const roomPath = (code: string) => `fsRooms/${code}`;
const boardPath = (code: string, team: string) => `fsBoards/${code}/${team}`;

// ---------- Lecture ----------

function toRoom(code: string, v: any): Room {
  const teams: Record<string, Team> = {};
  for (const [id, t] of Object.entries<any>(v.teams ?? {})) {
    teams[id] = { seats: t.seats ?? {}, members: t.members ?? {}, observers: t.observers ?? {}, doneMs: t.doneMs, manual: t.manual };
  }
  return {
    code,
    facilitator: v.facilitator,
    createdAt: v.createdAt ?? 0,
    status: v.status ?? 'lobby',
    clock: v.clock ?? null,
    participants: v.participants ?? {},
    teams,
  };
}

export function useRoom(code: string): { room: Room | null; loading: boolean; missing: boolean } {
  const [state, setState] = useState<{ room: Room | null; loading: boolean; missing: boolean }>({ room: null, loading: true, missing: false });
  useEffect(
    () =>
      onValue(
        ref(db, roomPath(code)),
        (snap) => {
          const v = snap.val();
          if (!v || !v.facilitator) setState({ room: null, loading: false, missing: true });
          else setState({ room: toRoom(code, v), loading: false, missing: false });
        },
        () => setState({ room: null, loading: false, missing: true }),
      ),
    [code],
  );
  return state;
}

function toBoard(v: any): Board {
  return { pieces: v?.pieces ?? {}, events: Object.values<GameEvent>(v?.events ?? {}) };
}

export function useBoard(code: string, team: string | null): Board | null {
  const [board, setBoard] = useState<Board | null>(null);
  useEffect(() => {
    if (!team) return;
    return onValue(ref(db, boardPath(code, team)), (snap) => setBoard(toBoard(snap.val())));
  }, [code, team]);
  return board;
}

/** Toutes les tables (animateur, débrief). */
export function useAllBoards(code: string): Record<string, Board> {
  const [boards, setBoards] = useState<Record<string, Board>>({});
  useEffect(
    () =>
      onValue(ref(db, `fsBoards/${code}`), (snap) => {
        const out: Record<string, Board> = {};
        for (const [t, v] of Object.entries<any>(snap.val() ?? {})) out[t] = toBoard(v);
        setBoards(out);
      }),
    [code],
  );
  return boards;
}

/** Heure serveur, rafraîchie toutes les 500 ms, pour le chrono. */
export function useNow(): number {
  const [now, setNow] = useState(serverNow());
  useEffect(() => {
    const id = setInterval(() => setNow(serverNow()), 500);
    return () => clearInterval(id);
  }, []);
  return now;
}

export function gameTime(room: Room): number {
  return elapsed(room.clock, serverNow());
}

/** Où se trouve ce participant : équipe, place de joueur ou observateur. */
export function whereIs(room: Room, uid: string): { team: string | null; seat: number | null } {
  for (const [id, t] of Object.entries(room.teams)) {
    if (t.members[uid] !== undefined) return { team: id, seat: t.members[uid] };
    if (t.observers[uid]) return { team: id, seat: null };
  }
  return { team: null, seat: null };
}

export function teamLabel(teamId: string): string {
  return `Équipe ${Number(teamId.replace(/\D/g, '')) + 1}`;
}

// ---------- Participants ----------

export async function createRoom(uid: string): Promise<string> {
  for (let attempt = 0; attempt < 10; attempt++) {
    const code = randomCode();
    try {
      await set(ref(db, `${roomPath(code)}/facilitator`), uid);
    } catch {
      continue; // code déjà pris
    }
    await update(ref(db, roomPath(code)), { createdAt: serverNow(), status: 'lobby' });
    rememberMyRoom(code);
    return code;
  }
  throw new Error('Impossible de créer une salle, réessaie.');
}

// ---------- Ménage des salles expirées ----------

const MY_ROOMS_KEY = 'fs-my-rooms';

/** Codes des salles créées sur cet appareil (la base ne laisse pas lister les salles). */
export function myRooms(): string[] {
  try {
    const list = JSON.parse(globalThis.localStorage?.getItem(MY_ROOMS_KEY) ?? '[]');
    return Array.isArray(list) ? list.filter((c): c is string => typeof c === 'string') : [];
  } catch {
    return [];
  }
}

function saveMyRooms(codes: string[]) {
  try {
    globalThis.localStorage?.setItem(MY_ROOMS_KEY, JSON.stringify(codes));
  } catch {
    /* stockage plein ou interdit : pas de ménage automatique, sans autre effet */
  }
}

function rememberMyRoom(code: string) {
  const codes = myRooms();
  if (!codes.includes(code)) saveMyRooms([...codes, code]);
}

/**
 * Efface les salles de cet appareil créées il y a plus de 30 jours, avec leurs tables
 * (fsRooms et fsBoards ensemble). Sans effet en cas d'erreur.
 */
export async function sweepMyExpiredRooms(): Promise<void> {
  const codes = myRooms();
  if (!codes.length) return;
  try {
    const entries = await Promise.all(codes.map(async (code) => {
      const exists = (await get(ref(db, `${roomPath(code)}/facilitator`))).exists();
      const at = (await get(ref(db, `${roomPath(code)}/createdAt`))).val();
      return [code, exists ? (typeof at === 'number' ? at : 0) : null] as const;
    }));
    const { drop, forget } = expiredRooms(Object.fromEntries(entries), serverNow());
    await Promise.all(drop.map((code) =>
      update(ref(db), { [roomPath(code)]: null, [`fsBoards/${code}`]: null }).catch(() => undefined)));
    if (forget.length) saveMyRooms(myRooms().filter((c) => !forget.includes(c)));
  } catch {
    /* hors ligne ou refusé : on réessaiera à la prochaine visite */
  }
}

export async function roomExists(code: string): Promise<boolean> {
  return (await get(ref(db, `${roomPath(code)}/facilitator`))).exists();
}

export function nameTaken(room: Room, uid: string, name: string): boolean {
  const key = name.trim().toLocaleLowerCase('fr');
  return Object.entries(room.participants).some(([u, p]) => u !== uid && p.name.trim().toLocaleLowerCase('fr') === key);
}

export async function joinRoom(code: string, uid: string, name: string): Promise<void> {
  const path = `${roomPath(code)}/participants/${uid}`;
  const existing = await get(ref(db, path));
  if (existing.exists()) await update(ref(db, path), { name, online: true });
  else await set(ref(db, path), { name, joinedAt: serverNow(), online: true });
}

/** Présence : en ligne tant que l'onglet est ouvert. */
export function watchPresence(code: string, uid: string): () => void {
  const onlineRef = ref(db, `${roomPath(code)}/participants/${uid}/online`);
  return onValue(ref(db, '.info/connected'), (snap) => {
    if (snap.val() !== true) return;
    onDisconnect(onlineRef)
      .set(false)
      .then(() => set(onlineRef, true))
      .catch(() => undefined);
  });
}

// ---------- Jeu ----------

/** Écritures d'une pièce : à appeler au plus 10 fois par seconde pendant un glisser. */
export function movePiece(code: string, team: string, id: string, fields: Partial<PieceState>) {
  return update(ref(db, `${boardPath(code, team)}/pieces/${id}`), fields);
}

/** Don définitif : échoue si la pièce n'appartient plus au donneur. */
export async function givePiece(
  room: Room,
  team: string,
  id: string,
  from: number,
  to: number,
  pos: { x: number; y: number; z: number },
): Promise<boolean> {
  const result = await runTransaction(ref(db, `${boardPath(room.code, team)}/pieces/${id}`), (p: PieceState | null) => {
    if (!p || p.owner !== from) return undefined;
    return { ...p, owner: to, x: pos.x, y: pos.y, z: pos.z };
  });
  if (!result.committed) return false;
  await logEvent(room, team, { t: gameTime(room), type: 'give', seat: from, to, piece: id });
  return true;
}

export function logEvent(room: Room, team: string, e: GameEvent) {
  const clean = Object.fromEntries(Object.entries(e).filter(([, v]) => v !== undefined));
  return push(ref(db, `${boardPath(room.code, team)}/events`), clean);
}

/** Victoire d'une équipe : écrite une seule fois. */
export async function markDone(room: Room, team: string, manual = false) {
  const t = gameTime(room);
  const res = await runTransaction(ref(db, `${roomPath(room.code)}/teams/${team}/doneMs`), (cur: number | null) =>
    cur === null || cur === undefined ? t : undefined,
  );
  if (res.committed && manual) await set(ref(db, `${roomPath(room.code)}/teams/${team}/manual`), true);
}

// ---------- Animateur ----------

export function formTeamsNow(room: Room) {
  const uids = Object.keys(room.participants).filter((u) => u !== room.facilitator);
  const teams: Record<string, Team> = {};
  formTeams(uids).forEach((t, i) => {
    teams[`t${i}`] = {
      seats: Object.fromEntries(t.members.map((u, s) => [String(s), u])),
      members: Object.fromEntries(t.members.map((u, s) => [u, s])),
      observers: Object.fromEntries(t.observers.map((u) => [u, true])),
    };
  });
  return update(ref(db, roomPath(room.code)), { teams });
}

export function setObserverTeam(room: Room, uid: string, team: string | null) {
  const updates: Record<string, unknown> = {};
  for (const id of Object.keys(room.teams)) updates[`teams/${id}/observers/${uid}`] = null;
  if (team) updates[`teams/${team}/observers/${uid}`] = true;
  return update(ref(db, roomPath(room.code)), updates);
}

/** Assied un observateur à la place d'un joueur : il reprend ses pièces. */
export function seatObserver(room: Room, team: string, seat: number, uid: string) {
  const t = room.teams[team];
  const previous = t.seats[String(seat)];
  const updates: Record<string, unknown> = {};
  for (const id of Object.keys(room.teams)) updates[`teams/${id}/observers/${uid}`] = null;
  if (previous) {
    updates[`teams/${team}/members/${previous}`] = null;
    updates[`teams/${team}/observers/${previous}`] = true;
  }
  updates[`teams/${team}/seats/${seat}`] = uid;
  updates[`teams/${team}/members/${uid}`] = seat;
  return update(ref(db, roomPath(room.code)), updates);
}

export async function startGame(room: Room) {
  const boards: Record<string, unknown> = {};
  for (const id of Object.keys(room.teams)) boards[id] = { pieces: dealPieces() };
  await set(ref(db, `fsBoards/${room.code}`), boards);
  const updates: Record<string, unknown> = {
    status: 'playing',
    clock: { startedAt: serverNow(), pausedAt: 0, pausedTotal: 0, endedAt: 0 },
  };
  for (const id of Object.keys(room.teams)) {
    updates[`teams/${id}/doneMs`] = null;
    updates[`teams/${id}/manual`] = null;
  }
  return update(ref(db, roomPath(room.code)), updates);
}

export function pauseGame(room: Room) {
  return update(ref(db, roomPath(room.code)), { status: 'paused', 'clock/pausedAt': serverNow() });
}

export function resumeGame(room: Room) {
  const c = room.clock;
  if (!c) return Promise.resolve();
  return update(ref(db, roomPath(room.code)), {
    status: 'playing',
    'clock/pausedAt': 0,
    'clock/pausedTotal': (c.pausedTotal || 0) + (c.pausedAt ? serverNow() - c.pausedAt : 0),
  });
}

export function finishGame(room: Room) {
  const c = room.clock;
  const updates: Record<string, unknown> = { status: 'finished', 'clock/endedAt': serverNow() };
  if (c?.pausedAt) {
    updates['clock/pausedTotal'] = (c.pausedTotal || 0) + (serverNow() - c.pausedAt);
    updates['clock/pausedAt'] = 0;
  }
  return update(ref(db, roomPath(room.code)), updates);
}

/** Retour à la salle d'attente, équipes conservées. */
export async function backToLobby(room: Room) {
  await set(ref(db, `fsBoards/${room.code}`), null);
  const updates: Record<string, unknown> = { status: 'lobby', clock: null };
  for (const id of Object.keys(room.teams)) {
    updates[`teams/${id}/doneMs`] = null;
    updates[`teams/${id}/manual`] = null;
  }
  return update(ref(db, roomPath(room.code)), updates);
}
