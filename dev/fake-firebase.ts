// Remplace firebase/app, firebase/auth et firebase/database en mode « npm run dev:fake ».
// Chaque onglet est un utilisateur anonyme différent, relié au faux serveur dev/fake-server.mjs.
/* eslint-disable @typescript-eslint/no-explicit-any */

type Cb = (snap: Snap) => void;
interface Snap {
  val(): any;
  exists(): boolean;
}
const snap = (v: any): Snap => ({ val: () => v ?? null, exists: () => v !== null && v !== undefined });

const params = new URLSearchParams(location.search);
const uid = (() => {
  const forced = params.get('uid');
  if (forced) return forced;
  let u = sessionStorage.getItem('fake-uid');
  if (!u) {
    u = `u-${Math.random().toString(36).slice(2, 10)}`;
    sessionStorage.setItem('fake-uid', u);
  }
  return u;
})();

const ws = new WebSocket(`ws://${location.hostname}:${(import.meta as any).env?.VITE_FAKE_PORT || 9555}`);
const ready = new Promise<void>((resolve) => ws.addEventListener('open', () => resolve()));
let seq = 0;
const pending = new Map<number, (m: any) => void>();
const listeners = new Map<number, Cb>();
ws.addEventListener('message', (e) => {
  const m = JSON.parse(String(e.data));
  if (m.op === 'reply') {
    pending.get(m.id)?.(m);
    pending.delete(m.id);
  } else if (m.op === 'val') listeners.get(m.subId)?.(snap(m.value));
});
async function call(msg: any): Promise<any> {
  await ready;
  const id = ++seq;
  return new Promise((resolve) => {
    pending.set(id, resolve);
    ws.send(JSON.stringify({ ...msg, id }));
  });
}
const hello = call({ op: 'hello', uid });
const must = (m: any) => {
  if (!m.ok) throw new Error('PERMISSION_DENIED');
  return m;
};
(window as any).__fake = { call, uid };

// ---- firebase/app
export const initializeApp = (..._a: any[]) => ({});

// ---- firebase/auth
export type User = { uid: string };
const user: User = { uid };
export const getAuth = (..._a: any[]) => ({ currentUser: user });
export const connectAuthEmulator = (..._a: any[]) => undefined;
export function onAuthStateChanged(_auth: any, cb: (u: User) => void) {
  hello.then(() => cb(user));
  return () => undefined;
}
export const signInAnonymously = async (..._a: any[]) => {
  await hello;
  return { user };
};

// ---- firebase/database
export const getDatabase = (..._a: any[]) => ({});
export const connectDatabaseEmulator = (..._a: any[]) => undefined;
export const ref = (_db: any, path = '') => ({ path, key: path.split('/').pop() });

export function onValue(r: { path: string }, cb: Cb, _err?: any) {
  if (r.path === '.info/connected') {
    hello.then(() => cb(snap(true)));
    return () => undefined;
  }
  if (r.path === '.info/serverTimeOffset') {
    cb(snap(0));
    return () => undefined;
  }
  const subId = ++seq;
  listeners.set(subId, cb);
  hello.then(() => ws.send(JSON.stringify({ op: 'sub', path: r.path, subId })));
  return () => {
    listeners.delete(subId);
    if (ws.readyState === 1) ws.send(JSON.stringify({ op: 'unsub', subId }));
  };
}
export const get = async (r: { path: string }) => snap((await call({ op: 'get', path: r.path })).value);
export const set = async (r: { path: string }, value: any) => void must(await call({ op: 'set', path: r.path, value: value ?? null }));
export const remove = async (r: { path: string }) => set(r, null);
export const update = async (r: { path: string }, value: any) => void must(await call({ op: 'update', path: r.path, value }));
export function push(r: { path: string }, value: any) {
  const key = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  return set({ path: `${r.path}/${key}` }, value);
}
export async function runTransaction(r: { path: string }, fn: (cur: any) => any) {
  let cur = (await call({ op: 'get', path: r.path })).value;
  for (let i = 0; i < 20; i++) {
    const next = fn(cur === undefined ? null : JSON.parse(JSON.stringify(cur)));
    if (next === undefined) return { committed: false, snapshot: snap(cur) };
    const m = await call({ op: 'tx', path: r.path, expected: cur, value: next });
    if (m.ok) return { committed: true, snapshot: snap(next) };
    if (!m.retry) throw new Error('PERMISSION_DENIED');
    cur = m.value;
  }
  return { committed: false, snapshot: snap(cur) };
}
export const onDisconnect = (r: { path: string }) => ({
  set: async (value: any) => void (await call({ op: 'ondisc', path: r.path, value })),
});
